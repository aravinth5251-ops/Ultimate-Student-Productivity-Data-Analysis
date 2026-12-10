"""Personalized, rule-based student productivity recommendation engine."""

from typing import Any, Dict, List

from backend.config import RECOMMENDATION_THRESHOLDS

PRIORITY_RANK = {"High": 0, "Medium": 1, "Low": 2}


def generate_recommendations(student: Dict[str, Any]) -> List[Dict[str, str]]:
    """
    Generate prioritized, non-judgmental, data-driven recommendations based on a student's
    actual recorded metrics against documented dataset thresholds.
    Note: mental_health_score is intentionally excluded from diagnostic rules.
    """
    t = RECOMMENDATION_THRESHOLDS
    recs: List[Dict[str, str]] = []

    study_h = float(student["study_hours"])
    self_study_h = float(student["self_study_hours"])
    sleep_h = float(student["sleep_hours"])
    social_h = float(student["social_media_hours"])
    gaming_h = float(student["gaming_hours"])
    screen_h = float(student["screen_time_hours"])
    exercise_m = float(student["exercise_minutes"])
    focus = float(student["focus_index"])
    burnout = float(student["burnout_level"])
    productivity = float(student.get("productivity_score", student.get("predicted_productivity_score", 37.27)))
    deadline = int(student["upcoming_deadline"])

    # 1. Study Habit Improvement
    if study_h < t["low_study_hours"]:
        recs.append({
            "category": "Study Habit Improvement",
            "reason": f"Recorded daily study time ({study_h:.2f} hrs) is below the dataset reference ({t['low_study_hours']} hrs; dataset mean is 4.54 hrs).",
            "recommendation": "Try blocking two or three focused 45-minute study sessions at consistent times each day to build steady momentum.",
            "priority": "High" if study_h < 2.2 else "Medium",
        })
    elif self_study_h < t["low_self_study_hours"]:
        recs.append({
            "category": "Study Habit Improvement",
            "reason": f"Independent self-study ({self_study_h:.2f} hrs/day) is below the reference benchmark ({t['low_self_study_hours']} hrs).",
            "recommendation": "Add a short daily review block for active recall or practice problems outside formal class hours.",
            "priority": "Medium",
        })

    # 2. Focus Improvement
    if focus < t["low_focus_index"]:
        recs.append({
            "category": "Focus Improvement",
            "reason": f"Focus index ({focus:.2f}) sits in the lower quartile (below {t['low_focus_index']}; dataset mean is 29.43).",
            "recommendation": "Use distraction-free Pomodoro intervals (25 minutes study, 5 minutes break) and silence notifications while studying.",
            "priority": "High",
        })

    # 3. Digital Distraction Management
    if social_h > t["high_social_media_hours"] or gaming_h > t["high_gaming_hours"]:
        recs.append({
            "category": "Digital Distraction Management",
            "reason": (
                f"Leisure screen usage (social media: {social_h:.2f} hrs, gaming: {gaming_h:.2f} hrs) exceeds "
                "recommended benchmarks and correlates negatively with focus index in the dataset."
            ),
            "recommendation": "Set scheduled app limits during peak study hours and shift leisure screen use to post-study reward windows.",
            "priority": "High" if (social_h > 5.0 or gaming_h > 3.2) else "Medium",
        })
    elif screen_h > t["high_screen_time_hours"]:
        recs.append({
            "category": "Time Management",
            "reason": f"Overall daily screen time ({screen_h:.2f} hrs) exceeds {t['high_screen_time_hours']} hrs, which aligns with elevated burnout in the data.",
            "recommendation": "Batch online reading and take a 5-minute eye break every hour to reduce digital fatigue.",
            "priority": "Medium",
        })

    # 4. Sleep Routine Awareness
    if sleep_h < t["short_sleep_hours"]:
        recs.append({
            "category": "Sleep Routine Awareness",
            "reason": f"Sleep duration ({sleep_h:.2f} hrs/night) is below {t['short_sleep_hours']} hrs; shorter sleep strongly correlates with higher burnout in this dataset.",
            "recommendation": "Aim for a consistent 7–8 hour sleep window and avoid bright screens for 30 minutes before bedtime.",
            "priority": "High",
        })
    elif sleep_h > t["excess_sleep_hours"]:
        recs.append({
            "category": "Sleep Routine Awareness",
            "reason": f"Sleep duration ({sleep_h:.2f} hrs/night) is notably above the typical 7–8 hour range.",
            "recommendation": "Maintain a regular wake-up schedule to keep daytime study energy consistent.",
            "priority": "Low",
        })

    # 5. Physical Activity
    if exercise_m < t["low_exercise_minutes"]:
        recs.append({
            "category": "Physical Activity",
            "reason": f"Daily physical activity ({exercise_m:.0f} min) is below the 30-minute guideline (dataset mean is 74.5 min).",
            "recommendation": "Incorporate a brisk 20–30 minute walk, stretching, or light workout between study blocks to help manage fatigue.",
            "priority": "Medium",
        })

    # 6. Deadline Planning & Burnout Balance
    if deadline == 1 and burnout > t["high_burnout_level"]:
        recs.append({
            "category": "Deadline Planning",
            "reason": f"An upcoming deadline is active alongside an elevated burnout index ({burnout:.2f} > {t['high_burnout_level']}).",
            "recommendation": "Break the upcoming deliverable into small daily milestones and prioritize sleep breaks to prevent last-minute overload.",
            "priority": "High",
        })
    elif deadline == 1:
        recs.append({
            "category": "Deadline Planning",
            "reason": "An upcoming academic deadline is currently active.",
            "recommendation": "Create a simple milestone checklist allocating specific review hours over the next several days.",
            "priority": "Medium",
        })
    elif burnout > t["high_burnout_level"]:
        recs.append({
            "category": "Balanced Study Schedule",
            "reason": f"Burnout index ({burnout:.2f}) is in the upper quartile (above {t['high_burnout_level']}).",
            "recommendation": "Balance heavy study periods with offline rest, physical movement, and realistic daily study caps.",
            "priority": "High",
        })

    # 7. Time Management for Caffeine & Study Balance
    if float(student.get("caffeine_intake_mg", 0)) > t["high_caffeine_mg"]:
        recs.append({
            "category": "Time Management",
            "reason": f"Caffeine intake ({float(student['caffeine_intake_mg']):.0f} mg) is in the high range (> {t['high_caffeine_mg']} mg).",
            "recommendation": "Keep caffeine intake earlier in the day so it does not interfere with nighttime rest.",
            "priority": "Low",
        })

    # 8. Positive Reinforcement / Balanced Study Schedule when habits are already healthy
    if not recs or (productivity >= 60.0 and len(recs) < 2):
        recs.append({
            "category": "Balanced Study Schedule",
            "reason": f"Overall study, sleep ({sleep_h:.2f} hrs), and productivity ({productivity:.2f}) indicators show steady balance.",
            "recommendation": "Keep your current consistent routine and periodically review weekly goals to stay ahead of upcoming deadlines.",
            "priority": "Low",
        })

    # Sort strictly High -> Medium -> Low and cap at top 6 unique non-repeated recommendations
    recs.sort(key=lambda r: PRIORITY_RANK.get(r["priority"], 3))
    return recs[:6]
