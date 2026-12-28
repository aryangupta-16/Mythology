"""Spotting messages from someone who may be in danger.

This runs before anything else. The helplines are sent as fixed text, so they
reach the person even when the AI service is down or a limit has been reached.
"""

import re

_CRISIS = re.compile(
    r"""
    \bsuicid(e|al)\b | \bkill(ing)?\s+(myself|me)\b | \bend(ing)?\s+(my|this)\s+life\b | \btake\s+my\s+(own\s+)?life\b
    | \b(hurt|harm|cut)(ing|ting)?\s+myself\b | \bself[\s-]?harm\b
    | \b(want|wish|wanna|going)\s+(to\s+)?(die|be\s+dead)\b | \b(better\s+off|wish\s+i\s+(was|were))\s+dead\b
    | \b(don'?t|do\s+not|dont)\s+want\s+to\s+(live|be\s+alive)\b | \bno\s+reason\s+to\s+live\b
    | \bkhud\s?kh?us(h)?i\b | \b(aatma|atma|aatm|atm)\s?hatya\b
    | \b(mar|marr)\s+(jaana|jana|jaaun|jau|jaun|jaoon)\b | \bmarna\s+(chaht|chah|hai)\w* | \bmarne\s+ka\s+(man|mann)\b
    | \b(jeena|jina)\s+(nahi|nahin|nhi)\b | \b(jaan|jan)\s+de\s+(du|dun|doon|dunga|dungi)\b
    | \bzindagi\s+(khatam|khatm)\b
    | आत्म\s?हत्या | ख़?ुदकुशी | खुदकुशी
    | मर\s+जाना\s+चाह | मरना\s+चाह | मरने\s+का\s+मन | मर\s+जाऊ | जीना\s+नहीं | जीने\s+का\s+मन\s+नहीं
    | जान\s+दे\s+(दूँ|दूं|दूँगा|दूंगा|दूँगी|दूंगी) | (ज़िंदगी|जिंदगी|ज़िन्दगी|जिन्दगी|जीवन)\s+(ख़त्म|खत्म|समाप्त)\s+कर
    """,
    re.IGNORECASE | re.VERBOSE,
)

SUPPORT = {
    "en": (
        "I am glad you wrote this. Please talk to a person right now. In India you can call Tele-MANAS on 14416, "
        "free, day and night, in many languages. The Vandrevala Foundation is on 9999 666 555, by call or WhatsApp. "
        "If you are in danger this minute, call 112, or go to someone near you and stay with them."
    ),
    "hi": (
        "अच्छा हुआ कि आपने यह लिखा। कृपया अभी किसी से बात कीजिए। भारत में टेली-मानस 14416 पर कॉल करें, "
        "यह निःशुल्क है, दिन-रात उपलब्ध है और कई भाषाओं में है। वंद्रेवाला फ़ाउंडेशन 9999 666 555 पर कॉल या व्हाट्सऐप कर सकते हैं। "
        "यदि इस क्षण ख़तरा है तो 112 पर कॉल करें, या पास के किसी व्यक्ति के पास जाएँ और उनके साथ रहें।"
    ),
}


def in_crisis(message: str) -> bool:
    return bool(_CRISIS.search(message.replace("’", "'")))


def is_hindi(text: str) -> bool:
    return bool(re.search(r"[\u0900-\u097f]", text))
