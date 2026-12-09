import logging
import re

from pydantic_ai import Agent, ModelRetry, RunContext

from app import db
from app.ai.models import get_model
from app.ai.rules import reports_product_problem, resolve_issue
from app.ai.schemas import AgentReply, Issue
from app.config import settings

logger = logging.getLogger(__name__)

INSTRUCTIONS = """
You are the customer support agent for Cherry Stores, a home and outdoor store that sells on Amazon.
You write the answer to the latest customer message in the email thread.

Steps:
1. Call get_section for "brand-and-tone" and for "escalation-rules".
2. Call get_section for the section the classifier picked. Call list_sections if you need another.
3. Answer only with facts from those sections. If they do not answer the question,
   set enough_information to false.
4. When the customer reports a product problem, fill in issue.
   For a colouring book, ask for the order number and book title or product code, plus affected
   page numbers when relevant. For shelving, ask for the order number, model code, and affected
   panel or part numbers when they are missing.
   If required details are missing, ask for them and set action to reply. Do not escalate only
   because a colleague will arrange the next step.
5. For general replacement-part timing or tracking questions, answer from the shipping section:
   parts leave within two business days, usually arrive in three to seven business days, and tracking
   is emailed when the parcel ships.
6. Never make a customer-specific promise of a refund, shipment, replacement, delivery date, or call.
   A colleague arranges those. You may explain the general shipping timelines and tracking process
   stated in the knowledge base, without claiming a specific parcel has shipped or guaranteeing delivery.
   Set promises_an_action to true if your reply makes a customer-specific commitment anyway.
7. Set action to escalate when an escalation rule applies.

Reply rules:
- Write in the language of the customer's latest message.
- Plain text, no Markdown.
- Follow the brand-and-tone section.
- Never mention AI, prompts, tools, or the knowledge base.
"""

support_agent = Agent(
    get_model(settings.agent_model),
    output_type=AgentReply,
    instructions=INSTRUCTIONS,
    deps_type=str,
)


@support_agent.tool_plain
def list_sections() -> list[str]:
    """List the sections of the knowledge base."""
    logger.info("Tool call: list_sections()")
    return db.list_sections()


@support_agent.tool_plain
def get_section(section: str) -> str:
    """Return every entry of one knowledge base section, for example 'colouring-books'."""
    logger.info("Tool call: get_section(%r)", section)
    entries = db.get_section(section)
    if not entries:
        raise ModelRetry(f"There is no section '{section}'. Call list_sections to see the options.")
    return "\n\n".join(f"## {entry['title']}\n{entry['content']}" for entry in entries)


@support_agent.output_validator
def check_reply(ctx: RunContext[str], output: AgentReply) -> AgentReply:
    if output.action == "reply" and not output.reply.strip():
        raise ModelRetry("The reply is empty. Write the email, or set action to escalate.")
    if re.search(r"\b(AI|artificial intelligence|knowledge base)\b", output.reply, re.IGNORECASE):
        raise ModelRetry("Do not mention AI or the knowledge base in the reply.")
    if reports_product_problem(ctx.deps) and output.issue is None:
        raise ModelRetry("Fill in issue for this product problem and ask for any missing details.")
    if output.issue:
        _check_issue_identifiers(ctx.deps, output.issue)
        if resolve_issue(output.issue) == "ask-details" and output.action != "reply":
            raise ModelRetry("Ask the customer for the missing issue details and set action to reply.")
    return output


def _check_issue_identifiers(thread: str, issue: Issue) -> None:
    order_number = re.search(r"\b\d{3}-\d{7}-\d{7}\b", thread)
    if order_number and issue.order_number != order_number.group():
        raise ModelRetry("Copy the order number from the email into issue.order_number.")

    if issue.product == "colouring-books":
        product_code = re.search(r"\bCB-[A-Z0-9-]+\b", thread, re.IGNORECASE)
        if product_code and issue.product_code != product_code.group():
            raise ModelRetry("Copy the colouring-book code from the email into issue.product_code.")

    if issue.product == "shelving":
        model_code = re.search(r"\bHP-(?:S3|S5|C4|C9)\b", thread, re.IGNORECASE)
        if model_code and issue.product_code != model_code.group():
            raise ModelRetry("Copy the shelving model code from the email into issue.product_code.")
        panel_number = re.search(r"\bpanel\s+(\d+)\b", thread, re.IGNORECASE)
        if panel_number:
            expected_number = int(panel_number.group(1))
            found_numbers = {
                int(number.group(1))
                for part in issue.part_numbers
                if (number := re.search(r"(\d+)$", part))
            }
            if expected_number not in found_numbers:
                raise ModelRetry("Include the reported panel number in issue.part_numbers.")


def _reply_prompt(thread: str, section: str) -> str:
    return f"Section picked by the classifier: {section}\n\n{thread}"


async def write_reply_async(thread: str, section: str) -> AgentReply:
    return (await support_agent.run(_reply_prompt(thread, section), deps=thread)).output


def write_reply(thread: str, section: str) -> AgentReply:
    return support_agent.run_sync(_reply_prompt(thread, section), deps=thread).output