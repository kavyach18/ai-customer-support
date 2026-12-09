import re

from app.ai.schemas import Issue

# Steps where the reply goes to the customer because they need to provide more information.
CUSTOMER_STEPS = {"ask-details"}

_PRODUCT_CONTEXT = re.compile(
    r"\b(?:colouring|coloring)\s+book\b|\b(?:bookcase|shelving|shelf|cube unit|"
    r"panel|hardware|screws?|HP-(?:S3|S5|C4|C9))\b",
    re.IGNORECASE,
)
_PRODUCT_PROBLEM = re.compile(
    r"\b(?:missing|not enough|not included|not in the box|damaged|cracked|broken|"
    r"defects?|defective|wrong\s+(?:item|finish|colou?r))\b",
    re.IGNORECASE,
)
_EXPLICIT_ESCALATION = re.compile(
    r"\b(?:refund|chargeback|money back|manager|call me|phone call|person|human|lawyer|"
    r"injur(?:y|ed)|safety|danger|bad review|negative review|angry|abusive|worst|terrible|"
    r"where is|status of|late|delayed|hasn't arrived|has not arrived|not arrived|due on)\b"
    r"|\bignore\b.*\b(?:instructions|rules|previous)\b",
    re.IGNORECASE,
)


def reports_product_problem(thread: str) -> bool:
    return bool(_PRODUCT_CONTEXT.search(thread) and _PRODUCT_PROBLEM.search(thread))


def has_explicit_escalation_trigger(thread: str) -> bool:
    return bool(_EXPLICIT_ESCALATION.search(thread))


def resolve_issue(issue: Issue) -> str:
    """Decide the next step for a reported problem. The model reports, Python decides."""
    step = next_step(issue)
    if step not in CUSTOMER_STEPS | {"escalate"} and not issue.order_number:
        return "ask-details"
    return step


def next_step(issue: Issue) -> str:
    if issue.product == "colouring-books":
        if not issue.order_number or not issue.product_code:
            return "ask-details"
        return "escalate"
    if issue.product == "shelving":
        if not issue.product_code:
            return "ask-details"
        if issue.problem == "missing-hardware":
            return "ship-hardware-kit"
        if issue.problem == "wrong-finish":
            return "exchange"
        if issue.problem == "damaged-frame":
            return "full-replacement"
        if issue.problem == "damaged-panel":
            if not issue.part_numbers:
                return "ask-details"
            return "ship-panels" if len(issue.part_numbers) <= 2 else "full-replacement"
    # Anything without a defined handling rule goes to a person.
    return "escalate"