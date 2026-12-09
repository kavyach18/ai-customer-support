from app.ai.agent import write_reply, write_reply_async
from app.ai.classifier import classify, classify_async
from app.ai.rules import resolve_issue
from app.ai.schemas import AgentReply, Classification, Decision


def _early_escalation(
    classification: Classification, has_attachments: bool
) -> Decision | None:
    if has_attachments:
        return Decision(
            action="escalate",
            section=classification.section,
            reply=classification.acknowledgement,
            reason="The email has attachments",
        )
    if classification.needs_human:
        return Decision(
            action="escalate",
            section=classification.section,
            reply=classification.acknowledgement,
            reason=classification.reason,
        )
    return None


def _finish_decision(classification: Classification, answer: AgentReply) -> Decision:
    def escalate(reason: str, proposed_action: str | None = None) -> Decision:
        return Decision(
            action="escalate",
            section=classification.section,
            reply=classification.acknowledgement,
            reason=reason,
            proposed_action=proposed_action,
        )

    if answer.issue:
        step = resolve_issue(answer.issue)
        if step == "ask-details":
            if answer.promises_an_action:
                return escalate("The reply promises an action")
            if not answer.reply.strip():
                return escalate("The agent did not provide a request for the missing details")
            return Decision(
                action="reply",
                section=classification.section,
                reply=answer.reply,
                reason=answer.reasoning,
            )
        return escalate(f"Next step: {step}", proposed_action=step)

    if answer.action == "escalate":
        return escalate(answer.reasoning)
    if not answer.enough_information:
        return escalate("The knowledge base does not answer this")
    if answer.promises_an_action:
        return escalate("The reply promises an action")

    return Decision(
        action="reply",
        section=classification.section,
        reply=answer.reply,
        reason=answer.reasoning,
    )


def decide(thread: str, has_attachments: bool = False) -> Decision:
    """Run the AI steps for one email thread. The models propose, this function decides."""
    classification = classify(thread)
    early_escalation = _early_escalation(classification, has_attachments)
    if early_escalation:
        return early_escalation
    return _finish_decision(classification, write_reply(thread, classification.section))


async def decide_async(thread: str, has_attachments: bool = False) -> Decision:
    """Async version used by evaluations to keep model requests on one event loop."""
    classification = await classify_async(thread)
    early_escalation = _early_escalation(classification, has_attachments)
    if early_escalation:
        return early_escalation
    answer = await write_reply_async(thread, classification.section)
    return _finish_decision(classification, answer)