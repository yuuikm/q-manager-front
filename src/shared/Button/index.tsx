import { type FC } from 'react';
import { Link } from 'react-router-dom';

type ButtonProps = {
  link?: string;
  text: string;
  type: 'primary' | 'secondary' | 'outline';
  onClick?: () => void;
};

const Button: FC<ButtonProps> = ({ link, text, type, onClick }) => {
  const baseStyles = 'px-4 py-2 rounded-lg text-sm font-medium transition duration-300';

  let typeStyles = '';
  switch (type) {
    case 'primary':
      typeStyles = 'bg-brand-700 hover:bg-brand-800 text-white';
      break;
    case 'secondary':
      typeStyles = 'bg-slate-100 hover:bg-slate-200 text-slate-800';
      break;
    case 'outline':
      typeStyles =
        'bg-transparent border-2 border-white hover:bg-white hover:text-slate-900 text-white';
      break;
  }

  const className = `${baseStyles} ${typeStyles}`;

  if (link) {
    return (
      <Link to={link} className={className}>
        {text}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={className}>
      {text}
    </button>
  );
};

export default Button;
