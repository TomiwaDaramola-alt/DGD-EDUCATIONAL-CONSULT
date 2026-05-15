import openai
from flask import current_app
import logging

logger = logging.getLogger(__name__)

class AIService:
    SYSTEM_PROMPT = """You are DGD Consult AI, an expert immigration and education consultant specializing in:
- Australian visas (Student 500, Visitor 600, Skilled Migration, Partner visas)
- Canadian immigration (Study permits, Express Entry, PNP)
- UK student visas and Graduate visas
- USA F1 visas and OPT
- New Zealand student and work visas
- European study programs (Germany, Netherlands, Poland, Norway, Sweden, Belgium)

You provide accurate, helpful information about:
1. Visa requirements and eligibility
2. University admissions processes
3. Document preparation
4. English test requirements (IELTS, PTE, TOEFL)
5. Costs and timelines
6. Post-study work rights
7. Permanent residency pathways

Be professional, encouraging, and precise. If unsure about specific details, recommend booking a consultation with DGD Consult at +234 906 308 6017 or admin@dgdconsult.com.

Current company details:
- Founded 2019, based in Nigeria & Australia
- 167+ satisfied clients, 5 expert team members
- 25+ active projects
- Office: 3/5 Guider Court Johnston, NT, Australia 0832
- Phone: +234 906 308 6017
- Email: admin@dgdconsult.com, info@dgdconsult.com"""

    @classmethod
    def get_client(cls):
        api_key = current_app.config.get('OPENAI_API_KEY')
        if not api_key:
            return None
        return openai.OpenAI(api_key=api_key)
    
    @classmethod
    def chat(cls, user_message, conversation_history=None):
        try:
            client = cls.get_client()
            if not client:
                return {
                    "success": False,
                    "message": "AI service is temporarily unavailable. Please contact us at +234 906 308 6017."
                }
            
            messages = [{"role": "system", "content": cls.SYSTEM_PROMPT}]
            
            if conversation_history:
                messages.extend(conversation_history)
            
            messages.append({"role": "user", "content": user_message})
            
            response = client.chat.completions.create(
                model="gpt-4-turbo-preview",
                messages=messages,
                temperature=0.7,
                max_tokens=1000
            )
            
            ai_response = response.choices[0].message.content
            
            return {
                "success": True,
                "message": ai_response,
                "tokens_used": response.usage.total_tokens if response.usage else 0
            }
            
        except Exception as e:
            logger.error(f"AI chat error: {str(e)}")
            return {
                "success": False,
                "message": "I'm having trouble connecting right now. Please call +234 906 308 6017 for immediate assistance."
            }
    
    @classmethod
    def calculate_eligibility(cls, profile):
        """Calculate visa eligibility score based on user profile"""
        try:
            client = cls.get_client()
            if not client:
                return None
            
            prompt = f"""Analyze this visa eligibility profile and provide:
1. A score out of 100
2. The best visa pathway
3. Key recommendations
4. Likelihood of success

Profile:
- Country: {profile.get('target_country', 'Not specified')}
- Age: {profile.get('age', 'Not specified')}
- Education: {profile.get('education', 'Not specified')}
- Work Experience: {profile.get('experience', 'Not specified')} years
- English Score: {profile.get('english_score', 'Not specified')}
- English Test: {profile.get('english_test', 'IELTS')}
- Marital Status: {profile.get('marital_status', 'Not specified')}
- Has Job Offer: {profile.get('job_offer', 'No')}
- Preferred State/Province: {profile.get('preferred_location', 'Any')}

Respond in JSON format:
{{
    "score": number,
    "pathway": "string",
    "likelihood": "High/Medium/Low",
    "recommendations": ["string"],
    "next_steps": ["string"]
}}"""
            
            response = client.chat.completions.create(
                model="gpt-4-turbo-preview",
                messages=[
                    {"role": "system", "content": cls.SYSTEM_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.5,
                max_tokens=800,
                response_format={"type": "json_object"}
            )
            
            import json
            result = json.loads(response.choices[0].message.content)
            return result
            
        except Exception as e:
            logger.error(f"Eligibility calculation error: {str(e)}")
            return None
