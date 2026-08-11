import os
import re

FRONTEND_SRC = "C:/Users/vimle/OneDrive/Desktop/Place X/frontend/src"

def fix_imports(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # Fix paths in components/jobs, components/interviews etc.
    # Replace ../../../api with ../../api
    # wait, this is only true for files nested 3 levels deep like src/components/jobs/ApplyJobModal.tsx
    
    # It's safer to just let the script determine relative paths or do it with regex.
    # Let's do regex for known errors:
    
    # 1. react-form-hook to react-hook-form
    new_content = new_content.replace("'react-form-hook'", "'react-hook-form'")
    
    # 2. components/jobs/* and components/interviews/*: 
    # ../../../api -> ../../api
    # ../../../hooks -> ../../hooks
    if "src\\components\\jobs" in file_path or "src/components/jobs" in file_path.replace("\\", "/"):
        new_content = new_content.replace("'../../../api", "'../../api")
        new_content = new_content.replace("'../../../hooks", "'../../hooks")
        new_content = new_content.replace("'../../documents/ResumeSelector", "'../documents/ResumeSelector")
        new_content = new_content.replace("'../../lib/format", "'../../lib/format")

    if "src\\components\\interviews" in file_path or "src/components/interviews" in file_path.replace("\\", "/"):
        new_content = new_content.replace("'../../../api", "'../../api")
        
    if "src\\hooks" in file_path or "src/hooks" in file_path.replace("\\", "/"):
        new_content = new_content.replace("'../lib/api'", "'../api/client'")

    if "src\\pages\\JobProfile" in file_path or "src/pages/JobProfile" in file_path.replace("\\", "/"):
        new_content = new_content.replace("'../lib/format'", "'../lib/format'")

    if "src\\pages\\JobPreferences" in file_path or "src/pages/JobPreferences" in file_path.replace("\\", "/"):
        # Fix import { ... } from "C:/Users/.../api/index"
        new_content = re.sub(r'from\s+["\'].*?/frontend/src/api/index["\']', "from '../api'", new_content)

    if "src\\pages\\ApplicationProfile" in file_path or "src/pages/ApplicationProfile" in file_path.replace("\\", "/"):
        new_content = new_content.replace("'../components/applications/ApplicationOverview'", "'../components/applications/ApplicationOverview'")
        # Wait, if ApplicationOverview doesn't exist, we need to know where it is.
        
    if "src\\components\\notifications" in file_path or "src/components/notifications" in file_path.replace("\\", "/"):
        # Fix NotificationType enum usage error by replacing with literal strings if we converted enum to type.
        # However, if we converted it, it's easier to just use strings.
        new_content = new_content.replace('NotificationType.APPLICATION_STATUS_CHANGED', "'APPLICATION_STATUS_CHANGED'")
        new_content = new_content.replace('NotificationType.INTERVIEW_TODAY', "'INTERVIEW_TODAY'")
        new_content = new_content.replace('NotificationType.INTERVIEW_UPCOMING', "'INTERVIEW_UPCOMING'")
        new_content = new_content.replace('NotificationType.ASSESSMENT_DUE', "'ASSESSMENT_DUE'")
        new_content = new_content.replace('NotificationType.ASSESSMENT_UPCOMING', "'ASSESSMENT_UPCOMING'")
        new_content = new_content.replace('NotificationType.PREPARATION_DUE', "'PREPARATION_DUE'")
        new_content = new_content.replace('NotificationType.PREPARATION_OVERDUE', "'PREPARATION_OVERDUE'")
        new_content = new_content.replace('NotificationType.FOLLOW_UP_DUE', "'FOLLOW_UP_DUE'")
        new_content = new_content.replace('NotificationType.SYSTEM', "'SYSTEM'")
        new_content = new_content.replace('NotificationType.JOB_DEADLINE', "'JOB_DEADLINE'")
        
    # Implicit any parameter fixes:
    # app -> app: any, idx -> idx: number, etc.
    if "src\\components\\documents\\ResumeUsageModal" in file_path or "src/components/documents/ResumeUsageModal" in file_path.replace("\\", "/"):
        new_content = new_content.replace("(app, idx) =>", "(app: any, idx: number) =>")

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)

for root, dirs, files in os.walk(FRONTEND_SRC):
    for file in files:
        if file.endswith(('.ts', '.tsx')):
            fix_imports(os.path.join(root, file))

print("Done fixing paths")
