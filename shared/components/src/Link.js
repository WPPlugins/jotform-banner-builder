import React from 'react';
import UnstyledButton from './UnstyledButton';

const Link = ({ href, children, onClick }) => {
  if (href) {
    return (
      <a href={href} onClick={onClick} className="jfLink">
        {children}
      </a>
    );
  }
  return (
    <UnstyledButton
      onClick={onClick}
      className="inline-flex shrink-0 items-center whitespace-nowrap gap-2 justify-center radius-lg h-10 px-4 text-sm bg-green-500 hover:bg-green-600 color-white shadow-xs"
    >
      {children}
    </UnstyledButton>
  );
};

export default Link;
