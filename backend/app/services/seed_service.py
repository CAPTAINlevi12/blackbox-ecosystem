from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.concept import Concept
from app.models.mastery import Achievement

DEFAULT_CONCEPTS = [
    {
        "slug": "electric-motor",
        "title": "Electromechanical Conversion (DC Motor)",
        "domain": "Physics & Mechanics",
        "description": "How electrical current, magnetic fields, and rotor geometry produce torque.",
    },
    {
        "slug": "ohms-law",
        "title": "Ohm's Law & DC Circuits",
        "domain": "Electrical Engineering",
        "description": "Relationship between voltage, current, resistance, and power in circuits.",
    },
    {
        "slug": "gravity-motion",
        "title": "Gravity & Kinematics",
        "domain": "Classical Mechanics",
        "description": "How gravitational acceleration and mass shape motion and trajectories.",
    },
    {
        "slug": "network-reliability",
        "title": "Network Throughput & Latency",
        "domain": "Computer Networks",
        "description": "Impact of bandwidth, latency, and packet loss on system reliability.",
    },
    {
        "slug": "production-outage",
        "title": "Root-Cause & Fault Analysis",
        "domain": "Systems Engineering",
        "description": "Diagnosing system failures systematically using logs, alerts, and metrics.",
    },
]

DEFAULT_ACHIEVEMENTS = [
    {
        "slug": "first-investigation",
        "title": "First Responder",
        "description": "Complete your first BLACKBOX Investigate root-cause report.",
    },
    {
        "slug": "hypothesis-tester",
        "title": "Variable Explorer",
        "description": "Run parameter experiments across What If? simulations.",
    },
    {
        "slug": "motor-journey",
        "title": "Full-Stack Engineer",
        "description": "Engage with the Electric Motor concept across multiple modules.",
    },
]


def ensure_default_catalog(db: Session) -> None:
    """Idempotently seed canonical concepts and achievements if missing."""
    existing_slugs = set(db.scalars(select(Concept.slug)).all())
    added = False
    for item in DEFAULT_CONCEPTS:
        if item["slug"] not in existing_slugs:
            db.add(Concept(**item))
            added = True

    existing_ach = set(db.scalars(select(Achievement.slug)).all())
    for ach in DEFAULT_ACHIEVEMENTS:
        if ach["slug"] not in existing_ach:
            db.add(Achievement(**ach))
            added = True

    if added:
        db.commit()
