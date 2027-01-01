import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { toolId, type ToolName } from '../tools';

interface CollapsibleToolProps {
  title: ToolName;
  description: string;
  children: ReactNode;
}

const CollapsibleTool = ({ title, description, children }: CollapsibleToolProps) => {
  const id = toolId(title);
  const { hash, key } = useLocation();
  const ref = useRef<HTMLDetailsElement>(null);

  // /tools#cost-of-a-habit opens that calculator and scrolls to it.
  useEffect(() => {
    if (hash !== `#${id}` || !ref.current) return;
    ref.current.open = true;
    ref.current.scrollIntoView();
  }, [hash, key, id]);

  return (
    <details ref={ref} id={id} className="scroll-mt-6">
      <summary className="group cursor-pointer py-2">
        <span className="font-semibold text-link group-hover:underline">{title}</span>
        <span className="block pl-[1.1rem] text-[0.9375rem] leading-snug text-quiet">{description}</span>
      </summary>
      <div className="max-w-md pb-8 pl-[1.1rem] pt-3">{children}</div>
    </details>
  );
};

export default CollapsibleTool;
