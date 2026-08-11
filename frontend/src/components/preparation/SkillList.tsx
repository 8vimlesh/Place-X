import { useState } from 'react';
import { useUserSkills, useDeleteUserSkill } from '../../hooks/useSkills';
import { Loader2, Trash2, Award, Star, Trash } from 'lucide-react';

const levelMap: Record<string, number> = {
  'Beginner': 1,
  'Intermediate': 2,
  'Advanced': 3,
  'Expert': 4
};

export default function SkillList() {
  const { data: skills, isLoading } = useUserSkills();
  const deleteSkill = useDeleteUserSkill();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!skills || skills.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200 border-dashed">
        <Award className="mx-auto h-12 w-12 text-gray-300" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">No skills added yet</h3>
        <p className="mt-1 text-sm text-gray-500">Add your technical and soft skills to enable gap analysis.</p>
      </div>
    );
  }

  // Group by category
  const grouped = skills.reduce((acc, curr) => {
    const cat = curr.skill?.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(curr);
    return acc;
  }, {} as Record<string, typeof skills>);

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">{category}</h3>
          </div>
          <ul className="divide-y divide-gray-200">
            {items.map((item) => (
              <li key={item._id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <div className="font-medium text-gray-900 text-base">{item.skill?.name}</div>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center text-sm text-gray-600">
                      <Star className={`h-3.5 w-3.5 mr-1 ${levelMap[item.proficiency] >= 1 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      <Star className={`h-3.5 w-3.5 mr-1 ${levelMap[item.proficiency] >= 2 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      <Star className={`h-3.5 w-3.5 mr-1 ${levelMap[item.proficiency] >= 3 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      <Star className={`h-3.5 w-3.5 mr-1 ${levelMap[item.proficiency] >= 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      <span className="ml-1 font-medium">{item.proficiency}</span>
                    </div>
                    {item.years_of_experience ? (
                      <div className="text-sm text-gray-500">
                        {item.years_of_experience} {item.years_of_experience === 1 ? 'year' : 'years'} exp
                      </div>
                    ) : null}
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Remove this skill from your profile?')) {
                      deleteSkill.mutate(item._id!);
                    }
                  }}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  title="Remove skill"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
