import React from 'react';

const ModalHeader = ({ title, description, icon: Icon, iconColorStyle, onClose }) => (
  <div className="jfModal--title">
    {Icon && (
      <div className={`jfModal--title-icon jfModal--title-icon-${iconColorStyle || 'informative'}`}>
        <Icon />
      </div>
    )}
    <div className="jfModal--title-content">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  </div>
);

export default ModalHeader;
