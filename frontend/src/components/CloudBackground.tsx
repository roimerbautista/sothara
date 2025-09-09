import React from 'react';

const CloudBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Large blue background shape */}
      <div className="absolute top-0 left-0 w-3/5 h-full bg-[#7dd3fc] rounded-br-[200px] transform -skew-x-12 origin-top-left"></div>
      {/* Smaller white shape on the right */}
      <div className="absolute top-0 right-0 w-2/5 h-full bg-white rounded-tl-[200px] transform skew-x-12 origin-top-right"></div>
    </div>
  );
};

export default CloudBackground;