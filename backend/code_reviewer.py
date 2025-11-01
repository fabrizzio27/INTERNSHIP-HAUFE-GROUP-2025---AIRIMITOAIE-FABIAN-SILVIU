import json
import requests
from typing import Optional, Dict, Any
from datetime import datetime

class CodeReviewer:
    def __init__(self, ollama_url: str = "http://localhost:11434"):
        self.ollama_url = ollama_url
        self.model = "llama3.2"
        self.usage_stats = {"total_reviews": 0, "total_findings": 0, "total_tokens": 0}
    
    def check_llm_availability(self) -> bool:
        """Check if Ollama is running"""
        try:
            response = requests.get(f"{self.ollama_url}/api/tags", timeout=2)
            if response.status_code == 200:
                models = response.json().get("models", [])
                return any(self.model in m.get("name", "") for m in models)
        except:
            pass
        return False
    
    def _detect_language(self, filename: Optional[str]) -> str:
        """Detect programming language"""
        if filename:
            if filename.endswith('.py'):
                return "python"
            elif filename.endswith(('.js', '.jsx')):
                return "javascript"
            elif filename.endswith('.java'):
                return "java"
            elif filename.endswith(('.cpp', '.c')):
                return "cpp"
        return "python"
    
    def review_code(self, code: str, filename: Optional[str] = None,
                   language: Optional[str] = None, **kwargs) -> Dict[str, Any]:
        """Review code using Ollama LLM"""
        if not language:
            language = self._detect_language(filename)
        
        # Build prompt for LLM
        prompt = f"""Analyze this {language} code for issues. Respond with ONLY valid JSON, no markdown:

{{"findings": [{{"id":"SEC001","severity":"critical","message":"Issue title","details":"Explanation","recommendation":"Fix"}}], "summary": {{"total_findings":1,"critical":1,"high":0,"medium":0,"low":0,"overall_score":70}}}}

Code:
{code}

JSON response:"""

        try:
            # Call Ollama
            response = requests.post(
                f"{self.ollama_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json",
                    "options": {"temperature": 0.2, "num_predict": 1000}
                },
                timeout=120
            )
            result = response.json()
            llm_output = result.get("response", "").strip()
            
            # Track tokens
            self.usage_stats["total_tokens"] += result.get("eval_count", 0)
            
            # Clean and parse JSON
            llm_output = llm_output.replace("```json", "").replace("```", "").strip()
            
            # Try to find JSON in response
            import re
            json_match = re.search(r'\{.*\}', llm_output, re.DOTALL)
            if json_match:
                llm_output = json_match.group()
            
            review_data = json.loads(llm_output)
            
            # Ensure proper structure
            if "findings" not in review_data:
                review_data["findings"] = []
            if "summary" not in review_data:
                review_data["summary"] = {
                    "total_findings": len(review_data.get("findings", [])),
                    "critical": 0, "high": 0, "medium": 0, "low": 0,
                    "overall_score": 80
                }
            
            # Add metadata
            review_data["metadata"] = {
                "timestamp": datetime.now().isoformat(),
                "filename": filename,
                "language": language,
                "using_real_llm": True
            }
            
            # Update stats
            self.usage_stats["total_reviews"] += 1
            self.usage_stats["total_findings"] += len(review_data.get("findings", []))
            
            return review_data
            
        except Exception as e:
            print(f"LLM Error: {e}, Output was: {llm_output if 'llm_output' in locals() else 'No output'}")
            # Use pattern-based fallback
            findings = self._quick_scan(code)
            counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
            for f in findings:
                counts[f.get("severity", "low")] += 1
            
            return {
                "findings": findings,
                "summary": {
                    "total_findings": len(findings),
                    **counts,
                    "overall_score": max(0, 100 - len(findings) * 10)
                },
                "suggestions": [],
                "metadata": {
                    "timestamp": datetime.now().isoformat(),
                    "filename": filename,
                    "language": language,
                    "using_real_llm": False,
                    "fallback_reason": str(e)
                }
            }
    
    def _quick_scan(self, code: str):
        """Quick pattern scan as fallback"""
        findings = []
        lines = code.split('\n')
        
        for i, line in enumerate(lines, 1):
            line_lower = line.lower()
            
            if "password" in line_lower or "secret" in line_lower or "api_key" in line_lower:
                findings.append({
                    "id": f"SEC{i:03d}",
                    "severity": "critical",
                    "message": "Hardcoded credentials",
                    "details": f"Found hardcoded secret on line {i}",
                    "recommendation": "Use environment variables",
                    "line": i,
                    "code_snippet": line.strip()
                })
            
            if "console.log" in line:
                findings.append({
                    "id": f"JS{i:03d}",
                    "severity": "medium",
                    "message": "Console.log found",
                    "details": f"Debug statement on line {i}",
                    "recommendation": "Remove before production",
                    "line": i,
                    "code_snippet": line.strip()
                })
            
            if "except:" in line:
                findings.append({
                    "id": f"PY{i:03d}",
                    "severity": "medium",
                    "message": "Bare except clause",
                    "details": f"Too broad exception on line {i}",
                    "recommendation": "Catch specific exceptions",
                    "line": i,
                    "code_snippet": line.strip()
                })
            
            if "strcpy(" in line or "gets(" in line:
                findings.append({
                    "id": f"CPP{i:03d}",
                    "severity": "critical",
                    "message": "Unsafe C function",
                    "details": f"Buffer overflow risk on line {i}",
                    "recommendation": "Use safe alternatives",
                    "line": i,
                    "code_snippet": line.strip()
                })
        
        return findings
    
    def get_usage_stats(self) -> Dict[str, Any]:
        """Get usage statistics"""
        return self.usage_stats
    
    # Stub methods for API compatibility
    def review_git_staged(self) -> Dict[str, Any]:
        return {"error": "Not implemented"}
    
    def generate_fix(self, finding_id: str, action: str) -> Dict[str, Any]:
        return {"message": "Not implemented"}
    
    def add_comment_reply(self, comment_id: str, reply: str) -> Dict[str, Any]:
        return {"message": "Not implemented"}
    
    def get_available_guidelines(self) -> Dict[str, Any]:
        return {}
    
    def import_guidelines(self, content: str) -> Dict[str, Any]:
        return {"success": False}
