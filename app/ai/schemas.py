from typing import Literal

from pydantic import BaseModel, Field

Section = Literal["colouring-books", "shelving", "returns-and-warranty", "shipping", "other"]


class Classification(BaseModel):
    section: Section = Field(
        description="The customer's primary topic, regardless of whether a human escalation is needed"
    )
    language: str = Field(description="Language of the latest customer message, e.g. English")
    needs_human: bool = Field(
        description="True only when an always-escalate rule applies, not just because an issue needs a colleague"
    )
    reason: str = Field(description="One sentence explaining the classification")
    acknowledgement: str = Field(
        description="Short note in the customer's language that a colleague will reply; sign off as Support Team"
    )


class Issue(BaseModel):
    product: Literal["colouring-books", "shelving"]
    problem: Literal[
        "missing-item", "damaged-book", "printing-defect", "wrong-item",
        "missing-hardware", "damaged-panel", "damaged-frame", "wrong-finish",
    ]
    order_number: str | None = None
    days_since_delivery: int | None = None
    product_code: str | None = Field(
        default=None, description="Coloring-book title or code, or shelving model code"
    )
    affected_pages: list[str] = Field(
        default_factory=list, description="Page numbers affected by a coloring-book problem"
    )
    part_numbers: list[str] = Field(
        default_factory=list, description="Part numbers of damaged shelving panels, e.g. HP-S3-04"
    )


class AgentReply(BaseModel):
    action: Literal["reply", "escalate"]
    reply: str = Field(description="The email to the customer, plain text")
    reasoning: str = Field(description="Which knowledge base entries you used, and why")
    enough_information: bool = Field(description="True when the knowledge base answers the question")
    promises_an_action: bool = Field(
        description=(
            "True when the reply makes a customer-specific commitment to a refund, shipment, "
            "replacement, delivery date, or call; general knowledge-base timelines are not commitments"
        )
    )
    issue: Issue | None = Field(
        default=None, description="Fill in when the customer reports a problem with a product"
    )


class Decision(BaseModel):
    action: Literal["reply", "escalate"]
    section: str
    reply: str
    reason: str
    proposed_action: str | None = None