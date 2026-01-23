import React from 'react';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

export interface SkillBadgeGroupProps {
  skills: string[];
  variant?: 'matched' | 'missing' | 'default';
  onRemove?: (skill: string) => void;
  maxDisplay?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  clickable?: boolean;
  onSkillClick?: (skill: string) => void;
}

const variantStyles = {
  matched: 'bg-green-100 text-green-800 border-green-200',
  missing: 'bg-orange-100 text-orange-800 border-orange-200',
  default: 'bg-blue-100 text-blue-800 border-blue-200',
};

const sizeStyles = {
  sm: 'text-xs px-2 py-1',
  md: 'text-sm px-3 py-1.5',
  lg: 'text-base px-4 py-2',
};

export const SkillBadgeGroup: React.FC<SkillBadgeGroupProps> = ({
  skills,
  variant = 'default',
  onRemove,
  maxDisplay = 10,
  size = 'md',
  className = '',
  clickable = false,
  onSkillClick,
}) => {
  const displayedSkills = skills.slice(0, maxDisplay);
  const remainingCount = Math.max(0, skills.length - maxDisplay);

  const handleSkillClick = (skill: string) => {
    if (clickable && onSkillClick) {
      onSkillClick(skill);
    }
  };

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {displayedSkills.map((skill) => (
        <div
          key={skill}
          className={`group relative inline-flex items-center ${sizeStyles[size]} rounded border ${variantStyles[variant]} hover:shadow-md transition-all cursor-default`}
          onClick={() => handleSkillClick(skill)}
        >
          <span className="font-medium">{skill}</span>
          {onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(skill);
              }}
              className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity p-0 h-4 w-4 flex items-center justify-center hover:bg-black/10 rounded-full"
              aria-label={`Remove ${skill}`}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      ))}

      {remainingCount > 0 && (
        <Badge
          variant="outline"
          className={`${sizeStyles[size]} cursor-default`}
        >
          +{remainingCount} more
        </Badge>
      )}
    </div>
  );
};

export default SkillBadgeGroup;
