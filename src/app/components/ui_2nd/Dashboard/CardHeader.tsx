import { useNavigate } from "react-router";

type Props = {
  title: string;
  linkText: string;
  path: string;
};

export default function CardHeader({ title, linkText, path }: Props) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-between">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>

      <a
        onClick={() => navigate(path)}
        className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-700"
      >
        {linkText}
      </a>
    </div>
  );
}
