import os
import re

FRONTEND_SRC = "C:/Users/vimle/OneDrive/Desktop/Place X/frontend/src"

def fix_ts_errors(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    
    # 1. Remove unused React imports: import React, { useState } -> import { useState }
    new_content = re.sub(r'import\s+React\s*,\s*\{\s*', r'import { ', new_content)
    # import React from 'react';
    new_content = re.sub(r"import\s+React\s+from\s+['\"]react['\"];?\n?", "", new_content)
    
    # 2. Fix TS1484 type imports
    # Look for imports from our types and ensure they use `import type`
    # E.g. import { JobFilters } from '../../types' -> import type { JobFilters } from '../../types'
    # Actually simpler: any import from a types file or where the name matches
    types_to_fix = [
        "Resume", "ResumeExperience", "ResumeEducation", "ResumeProject", "ResumeContact",
        "JobFilters", "NotificationPreferencesUpdate", "NotificationPaginatedResponse",
        "Notification", "CalendarEvent"
    ]
    
    for t in types_to_fix:
        # Match `import { ..., Type, ... } from` and replace with `import type { Type }`
        # This is a naive replace, we just replace `t` with `type t` inside braces if it's the only one, or we just extract it.
        # Given the complexity, let's just do a global replace for `import { Type }` to `import type { Type }` if it's a direct match.
        new_content = re.sub(r'import\s+\{\s*' + t + r'\s*\}\s+from', r'import type { ' + t + r' } from', new_content)

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)

for root, dirs, files in os.walk(FRONTEND_SRC):
    for file in files:
        if file.endswith(('.ts', '.tsx')):
            fix_ts_errors(os.path.join(root, file))

print("Done fixing TS errors")
