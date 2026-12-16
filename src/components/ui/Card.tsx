import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'feature';
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, variant = 'default', className = '', ...props }) => {
  const baseStyles =
    'bg-pb-secondary p-6 sm:p-8 rounded-sm border border-pb-border transition-colors';

  const variants = {
    default: 'hover:border-pb-accent/30',
    feature: 'hover:border-pb-accent/40',
  };

  const mergedClassName = `${baseStyles} ${variants[variant]} ${className}`.trim().replace(/\s+/g, ' ');

  return (
    <div className={mergedClassName} {...props}>
      {children}
    </div>
  );
};

export default Card;
