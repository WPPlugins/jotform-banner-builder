import React from 'react';

const IconWrapper = ({ children, ...props }) => (
  <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" {...props}>
    {children}
  </svg>
);

export const IconMinus = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M4 12a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconCheck = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M18.707 7.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 1 1 1.414-1.414L10 14.586l7.293-7.293a1 1 0 0 1 1.414 0Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconXmark = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M17.707 7.707a1 1 0 0 0-1.414-1.414L12 10.586 7.707 6.293a1 1 0 0 0-1.414 1.414L10.586 12l-4.293 4.293a1 1 0 1 0 1.414 1.414L12 13.414l4.293 4.293a1 1 0 0 0 1.414-1.414L13.414 12l4.293-4.293Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconEyeFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M12 4C9.277 4 7.031 5.239 5.33 6.698c-1.7 1.458-2.89 3.164-3.512 4.174-.43.697-.43 1.56 0 2.256.623 1.01 1.812 2.716 3.512 4.174C7.032 18.762 9.278 20 12 20c2.72 0 4.967-1.239 6.668-2.698 1.7-1.458 2.89-3.164 3.513-4.174a2.138 2.138 0 0 0 0-2.256c-.623-1.01-1.812-2.716-3.513-4.174C16.968 5.238 14.721 4 12 4Zm0 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm2-4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconMagnifyingGlass = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M15.763 17.175a8.5 8.5 0 1 1 1.413-1.413l.031.03 4.5 4.5a1 1 0 0 1-1.414 1.415l-4.5-4.5a.903.903 0 0 1-.03-.032ZM17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconExclamationCircleFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M23 12c0 6.075-4.925 11-11 11S1 18.075 1 12 5.925 1 12 1s11 4.925 11 11m-11 2a1 1 0 0 1-1-1V7a1 1 0 0 1 2 0v6a1 1 0 0 1-1 1m0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconInfoCircleFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11Zm0-15a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm1 2.5a1 1 0 0 0-1-1h-1.5a1 1 0 1 0 0 2h.5V17a1 1 0 1 0 2 0v-6.5Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconAngleLeft = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M13.707 7.293a1 1 0 0 1 0 1.414L10.414 12l3.293 3.293a1 1 0 0 1-1.414 1.414l-4-4a1 1 0 0 1 0-1.414l4-4a1 1 0 0 1 1.414 0Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconAngleUp = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M11.293 8.293a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1-1.414 1.414L12 10.414l-3.293 3.293a1 1 0 0 1-1.414-1.414l4-4Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconAngleDown = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M7.293 10.293a1 1 0 0 1 1.414 0L12 13.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconArrowUpRightFromSquareSm = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M14 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0V5.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L18.586 4H15a1 1 0 0 1-1-1ZM5 4a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-5a1 1 0 1 0-2 0v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5a1 1 0 1 0 0-2H5Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconLinkDiagonal = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M17.959 6.04a3.714 3.714 0 0 1 0 5.253l-1.334 1.334a1 1 0 0 0 1.415 1.414l1.333-1.334a5.714 5.714 0 1 0-8.08-8.08L9.958 5.96a1 1 0 1 0 1.414 1.414l1.333-1.333a3.714 3.714 0 0 1 5.253 0Zm-10 10a1 1 0 0 1 0-1.414l6.667-6.667a1 1 0 1 1 1.414 1.414L9.374 16.04a1 1 0 0 1-1.415 0ZM6.04 12.707a3.714 3.714 0 0 0 5.252 5.252l1.334-1.333a1 1 0 1 1 1.414 1.414l-1.333 1.333a5.714 5.714 0 1 1-8.081-8.08l1.333-1.334a1 1 0 1 1 1.414 1.414L6.04 12.707Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconLocationPinFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M12 1a9 9 0 0 0-9 9c0 2.324.971 4.384 2.34 6.274 1.35 1.867 3.159 3.66 4.96 5.446l.037.036c.318.316.637.632.956.951a1 1 0 0 0 1.414 0c.319-.319.638-.635.956-.95l.037-.037c1.801-1.786 3.61-3.58 4.96-5.446C20.03 14.384 21 12.324 21 10a9 9 0 0 0-9-9ZM8 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconArrowPointerClickFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M9 1a1 1 0 0 1 1 1v1.5a1 1 0 0 1-2 0V2a1 1 0 0 1 1-1ZM3.293 3.293a1 1 0 0 1 1.414 0l1.06 1.06a1 1 0 0 1-1.413 1.415l-1.061-1.06a1 1 0 0 1 0-1.415Zm11.475 0a1 1 0 0 1 0 1.414l-1.06 1.06a1 1 0 1 1-1.415-1.413l1.06-1.061a1 1 0 0 1 1.415 0ZM1 9a1 1 0 0 1 1-1h1.5a1 1 0 0 1 0 2H2a1 1 0 0 1-1-1Zm4.768 3.293a1 1 0 0 1 0 1.414l-1.06 1.06a1 1 0 0 1-1.415-1.413l1.06-1.061a1 1 0 0 1 1.415 0Zm3.14-4.651a1 1 0 0 0-1.264 1.265l4.469 13.407a1 1 0 0 0 1.858.099l2.493-5.457a1 1 0 0 1 .494-.494l5.457-2.493a1 1 0 0 0-.1-1.858L8.91 7.642Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconSquaresDiamondFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M17.467 2.293a1 1 0 0 0-1.414 0L11.81 6.536a1 1 0 0 0 0 1.414l4.243 4.242a1 1 0 0 0 1.414 0L21.71 7.95a1 1 0 0 0 0-1.414l-4.243-4.243ZM3 4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H3Zm0 10a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H3Zm9 1a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconArrowsFromCenter = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M15 2a1 1 0 1 0 0 2h3.586l-5.293 5.293a1 1 0 0 0 1.414 1.414L20 5.414V9a1 1 0 1 0 2 0V3a1 1 0 0 0-1-1h-6ZM4 15a1 1 0 1 0-2 0v6a1 1 0 0 0 1 1h6a1 1 0 1 0 0-2H5.414l5.293-5.293a1 1 0 0 0-1.414-1.414L4 18.586V15Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconArrowsToCenter = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M21.707 3.707 16.414 9H20a1 1 0 1 1 0 2h-6.003a.997.997 0 0 1-.702-.29l-.004-.005a.997.997 0 0 1-.291-.702V4a1 1 0 1 1 2 0v3.586l5.293-5.293a1 1 0 1 1 1.414 1.414ZM4 13a1 1 0 1 0 0 2h3.586l-5.293 5.293a1 1 0 1 0 1.414 1.414L9 16.414V20a1 1 0 1 0 2 0v-6.003a.997.997 0 0 0-.997-.997H4Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconLockFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M9.5 7.5a2.5 2.5 0 0 1 5 0V10h-5V7.5Zm-3 2.5V7.5a5.5 5.5 0 1 1 11 0V10h.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h.5Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconEyeSlashFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M3.293 3.293a1 1 0 0 1 1.414 0l16 16a1 1 0 0 1-1.414 1.414l-16-16a1 1 0 0 1 0-1.414Zm13.046 14.461.728.728C15.636 19.372 13.938 20 12 20c-2.721 0-4.967-1.239-6.669-2.698-1.7-1.458-2.89-3.164-3.512-4.174a2.136 2.136 0 0 1 0-2.256c.62-1.005 1.8-2.699 3.487-4.152l.71.709 2.538 2.54a4 4 0 0 0 5.478 5.478l2.308 2.307Zm-.347-6a4 4 0 0 0-3.747-3.747L9.211 4.973l-.39-.39A9.032 9.032 0 0 1 11.998 4c2.722 0 4.968 1.239 6.67 2.698 1.7 1.458 2.89 3.164 3.512 4.174.429.697.429 1.56 0 2.256a19.216 19.216 0 0 1-2.061 2.754l-.354-.354-3.774-3.774Zm-5.925-.272a2 2 0 0 0 2.45 2.45l-2.45-2.45Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconPencilLineFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M15.886 2.586a2 2 0 0 1 2.829 0l2.699 2.699a2 2 0 0 1 0 2.828L9.309 20.218a2 2 0 0 1-.83.498l-3.887 1.19c-1.532.469-2.966-.965-2.498-2.497l1.19-3.889a2 2 0 0 1 .498-.83L15.886 2.587ZM17.301 4l-1.495 1.494 2.699 2.7 1.494-1.495L17.301 4ZM13 20a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-8Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconEllipsisVertical = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M12 7a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Zm0 7.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Zm-2.5 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconTrashFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M4 5h16a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1h-2.764c-.55-.614-1.348-1-2.236-1H9a2.99 2.99 0 0 0-2.236 1H4a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1Zm.036 1.534A.5.5 0 0 1 4.535 6h14.93a.5.5 0 0 1 .5.534l-.92 13.667A3 3 0 0 1 16.052 23H7.948a3 3 0 0 1-2.993-2.799l-.92-13.667ZM10 11a1 1 0 0 0-1 1v5a1 1 0 1 0 2 0v-5a1 1 0 0 0-1-1Zm4 0a1 1 0 0 0-1 1v5a1 1 0 1 0 2 0v-5a1 1 0 0 0-1-1Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconTrashExclamationFilled = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M7 5H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h2.764A3 3 0 0 1 9 1h6a3 3 0 0 1 2.236 1H20a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1zM4.036 6.534A.5.5 0 0 1 4.535 6h14.93a.5.5 0 0 1 .5.534l-.92 13.667A3 3 0 0 1 16.052 23H7.948a3 3 0 0 1-2.993-2.799zM12 16a1 1 0 0 1-1-1v-5a1 1 0 1 1 2 0v5a1 1 0 0 1-1 1m-1 3a1 1 0 1 1 2 0 1 1 0 0 1-2 0" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconPlus = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M13 5a1 1 0 1 0-2 0v6H5a1 1 0 1 0 0 2h6v6a1 1 0 1 0 2 0v-6h6a1 1 0 1 0 0-2h-6V5Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconAnglesSelectorSlashHorizontal = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M6.707 8.707a1 1 0 0 0-1.414-1.414l-4 4a1 1 0 0 0 0 1.414l4 4a1 1 0 0 0 1.414-1.414L3.414 12l3.293-3.293Zm12-1.414a1 1 0 1 0-1.414 1.414L20.586 12l-3.293 3.293a1 1 0 0 0 1.414 1.414l4-4a1 1 0 0 0 0-1.414l-4-4Zm-5.465-.263a1 1 0 0 1 .728 1.213l-2 8a1 1 0 1 1-1.94-.485l2-8a1 1 0 0 1 1.213-.728Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconAnglesSelectorHorizontal = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M9.707 8.707a1 1 0 0 0-1.414-1.414l-4 4a1 1 0 0 0 0 1.414l4 4a1 1 0 0 0 1.414-1.414L6.414 12l3.293-3.293Zm6-1.414a1 1 0 1 0-1.414 1.414L17.586 12l-3.293 3.293a1 1 0 0 0 1.414 1.414l4-4a1 1 0 0 0 0-1.414l-4-4Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconDesktop = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M1 6a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V6Zm2 9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2H3Zm18-2H3V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7ZM7 21a1 1 0 0 1 1-1h8a1 1 0 1 1 0 2H8a1 1 0 0 1-1-1Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconMobile = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M4 4a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V4Zm3-1a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-1v1a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V3H7Zm3 0h4v1h-4V3Zm0 15a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2h-4Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconAnglesSelectorVertical = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M12.707 4.293a1 1 0 0 0-1.414 0l-4 4a1 1 0 0 0 1.414 1.414L12 6.414l3.293 3.293a1 1 0 0 0 1.414-1.414l-4-4Zm-4 10a1 1 0 0 0-1.414 1.414l4 4a1 1 0 0 0 1.414 0l4-4a1 1 0 0 0-1.414-1.414L12 17.586l-3.293-3.293Z" clipRule="evenodd"/>
  </IconWrapper>
);

export const IconClock = (props) => (
  <IconWrapper {...props}>
    <path fillRule="evenodd" d="M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0Zm9-11C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1Zm1 6a1 1 0 1 0-2 0v6a1 1 0 0 0 1 1h4a1 1 0 1 0 0-2h-3V7Z" clipRule="evenodd"/>
  </IconWrapper>
);
