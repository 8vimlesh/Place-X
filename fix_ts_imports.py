import os
import re

FRONTEND_SRC = "C:/Users/vimle/OneDrive/Desktop/Place X/frontend/src"

def fix_imports(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # We need to change specific imports to `import type`
    # E.g. import { User } from ... -> import type { User } from ...
    # This is tricky without a TS parser, but we can do a naive replace for known types.
    
    types_to_fix = [
        "PlacementInsight", "DashboardSnapshot", "PipelineMiniView", "PreparationProgress",
        "PriorityPreparationTask", "RecentActivityItem", "RecommendedOpportunityItem",
        "SavedJobItem", "SkillReadiness", "LucideIcon", "UpcomingEventItem",
        "Document", "Resume", "Job", "JobFilters", "Notification", "PreparationTaskWithRelations",
        "ReactNode", "User", "LoginResponse", "AnalyticsParams", "Application", "Assessment",
        "GetCalendarEventsParams", "Company", "DocumentListParams", "Interview",
        "NotificationPreferences", "NotificationPreferencesUpdate", "NotificationPaginatedResponse",
        "PreparationTask", "ResumeExperience", "ResumeEducation", "ResumeProject", "ResumeContact",
        "CalendarEvent"
    ]

    new_content = content
    for t in types_to_fix:
        # Match `import { ..., Type, ... } from` and pull Type out to `import type { Type }`
        # Alternatively, if it's the only import: `import { Type } from` -> `import type { Type } from`
        # A simpler regex that just prepends `type ` if we find `import { Type }`
        new_content = re.sub(r'import\s+\{\s*(' + t + r')\s*\}', r'import type { \1 }', new_content)
        # Handle cases with multiple imports: this is harder.
        
    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)

for root, dirs, files in os.walk(FRONTEND_SRC):
    for file in files:
        if file.endswith(('.ts', '.tsx')):
            fix_imports(os.path.join(root, file))

print("Done fixing TS1484 type imports")
