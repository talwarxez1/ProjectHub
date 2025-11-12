import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

const JsonTree = ({ data, level = 0, name = null }) => {
  const [expanded, setExpanded] = useState(level < 2);
  
  if (data === null || data === undefined) {
    return <span className="text-slate-400 italic">null</span>;
  }
  
  if (typeof data !== 'object') {
    const valueColor = 
      typeof data === 'string' 
        ? 'text-emerald-600 dark:text-emerald-400' 
        : typeof data === 'number'
        ? 'text-blue-600 dark:text-blue-400'
        : 'text-purple-600 dark:text-purple-400';
    
    return (
      <span className={valueColor}>
        {typeof data === 'string' ? `"${data}"` : String(data)}
      </span>
    );
  }
  
  const isArray = Array.isArray(data);
  const isEmpty = isArray ? data.length === 0 : Object.keys(data).length === 0;
  
  if (isEmpty) {
    return <span className="text-slate-500">{isArray ? '[]' : '{}'}</span>;
  }
  
  const entries = isArray 
    ? data.map((value, index) => [index.toString(), value])
    : Object.entries(data);
  
  return (
    <div className={level > 0 ? '' : ''}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
      >
        {expanded ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
        <span>
          {isArray ? `Array[${data.length}]` : `Object{${Object.keys(data).length}}`}
        </span>
      </button>
      
      {expanded && (
        <div className="flex flex-col gap-2">
          {entries.map(([key, value]) => (
            <div key={key} className="flex gap-3 items-start">
              <span className="text-indigo-600 dark:text-indigo-400 shrink-0">
                {isArray ? `[${key}]` : `${key}:`}
              </span>
              <div className="flex-1">
                <JsonTree data={value} level={level + 1} name={key} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JsonTree;