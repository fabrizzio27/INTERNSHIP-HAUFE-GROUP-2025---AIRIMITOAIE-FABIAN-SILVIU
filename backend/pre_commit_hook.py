#!/usr/bin/env python3


import sys
import subprocess
import requests
from pathlib import Path

API_BASE = "http://localhost:8000"

def main():
    """Run code review on staged files"""
    print("🔍 Running AI Code Review on staged files...")
    
    try:
        # Check if backend is running
        response = requests.get(f"{API_BASE}/health", timeout=2)
        if response.status_code != 200:
            print("⚠️  Backend not available. Skipping review.")
            return 0
    except:
        print("⚠️  Backend not available. Skipping review.")
        return 0
    
    try:
        # Call review endpoint
        response = requests.post(f"{API_BASE}/api/review/git-staged", timeout=300)
        response.raise_for_status()
        
        data = response.json()
        
        if "error" in data:
            print(f"❌ Review failed: {data['error']}")
            return 1
        
        files_reviewed = data.get("files_reviewed", 0)
        if files_reviewed == 0:
            print("✅ No staged files to review.")
            return 0
        
        print(f"📝 Reviewed {files_reviewed} file(s)")
        
        # Check for critical issues
        has_critical = False
        total_findings = 0
        
        for review_data in data.get("reviews", []):
            review = review_data.get("review", {})
            summary = review.get("summary", {})
            
            if summary.get("critical", 0) > 0:
                has_critical = True
            
            total_findings += summary.get("total_findings", 0)
        
        if has_critical:
            print("🚨 Critical issues found! Review the findings before committing.")
            print("💡 Commit anyway? (y/N): ", end="")
            choice = input().strip().lower()
            if choice != 'y':
                return 1
        
        if total_findings > 0:
            print(f"⚠️  Found {total_findings} issue(s). Review recommended.")
        else:
            print("✅ No issues found!")
        
        return 0
        
    except requests.exceptions.RequestException as e:
        print(f"❌ Review request failed: {e}")
        return 1
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())




