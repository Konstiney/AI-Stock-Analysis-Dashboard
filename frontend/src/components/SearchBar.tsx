import { useState } from 'react';

interface SearchBarProps {
  onSearch: (code: string) => void;
  loading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, loading }) => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      onSearch(code.trim());
    }
  };

  return (
    <div className="search-section">
      <form onSubmit={handleSubmit} className="search-box">
        <input
          type="text"
          className="glass-input"
          placeholder="输入股票代码 (如: 000001)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={6}
          disabled={loading}
        />
        <button
          type="submit"
          className="glass-button"
          disabled={loading || !code.trim()}
        >
          {loading ? '查询中...' : '查询'}
        </button>
      </form>
    </div>
  );
};
