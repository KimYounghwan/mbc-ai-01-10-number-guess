
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameStatus, GameState, GuessRecord } from './types';
import { getAiCommentary } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    target: Math.floor(Math.random() * 100) + 1,
    guesses: [],
    status: GameStatus.STARTING,
    aiComment: "1부터 100 사이의 숫자를 맞춰보세요! 제가 당신의 실력을 지켜보겠어요.",
    isThinking: false
  });

  const [inputValue, setInputValue] = useState('');
  const historyEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    historyEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [gameState.guesses]);

  const startNewGame = () => {
    setGameState({
      target: Math.floor(Math.random() * 100) + 1,
      guesses: [],
      status: GameStatus.PLAYING,
      aiComment: "새로운 게임이 시작되었습니다! 행운을 빌어요.",
      isThinking: false
    });
    setInputValue('');
  };

  const handleGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    const guess = parseInt(inputValue);

    if (isNaN(guess) || guess < 1 || guess > 100) {
      alert("1에서 100 사이의 유효한 숫자를 입력해주세요!");
      return;
    }

    if (gameState.guesses.some(g => g.value === guess)) {
      alert("이미 시도했던 숫자입니다!");
      return;
    }

    setGameState(prev => ({ ...prev, isThinking: true }));
    setInputValue('');

    const feedback = guess === gameState.target 
      ? "정답입니다!" 
      : (guess > gameState.target ? "너무 커요!" : "너무 작아요!");

    const aiResponse = await getAiCommentary(
      guess, 
      gameState.target, 
      gameState.guesses.length + 1, 
      gameState.guesses.map(g => g.value)
    );

    const newGuess: GuessRecord = {
      value: guess,
      timestamp: Date.now(),
      feedback: feedback
    };

    setGameState(prev => ({
      ...prev,
      guesses: [...prev.guesses, newGuess],
      status: guess === prev.target ? GameStatus.WON : GameStatus.PLAYING,
      aiComment: aiResponse,
      isThinking: false
    }));
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 flex flex-col min-h-screen">
      {/* Header */}
      <header className="text-center mb-10 mt-6">
        <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
          Gemini Quest
        </h1>
        <p className="text-slate-400 text-lg">AI와 함께하는 숫자 맞추기 챌린지</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Left: Input & Interaction */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700 shadow-2xl relative overflow-hidden">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <i className={`fas ${gameState.isThinking ? 'fa-robot animate-bounce text-cyan-400' : 'fa-brain text-blue-400'} text-3xl`}></i>
              </div>

              <div className="bg-slate-900/50 p-6 rounded-2xl mb-8 w-full border border-slate-700/50 min-h-[100px] flex items-center justify-center text-center">
                <p className="text-xl leading-relaxed text-slate-200">
                  {gameState.isThinking ? "생각 중..." : `"${gameState.aiComment}"`}
                </p>
              </div>

              {gameState.status === GameStatus.WON ? (
                <div className="text-center animate-fadeIn">
                  <div className="mb-6">
                    <span className="text-6xl">🎉</span>
                    <h2 className="text-3xl font-bold mt-4 text-green-400">축하합니다!</h2>
                    <p className="text-slate-400 mt-1">{gameState.guesses.length}번 만에 맞추셨네요!</p>
                  </div>
                  <button 
                    onClick={startNewGame}
                    className="bg-blue-600 hover:bg-blue-500 transition-colors px-10 py-4 rounded-full font-bold text-lg shadow-lg hover:shadow-blue-500/20"
                  >
                    다시 도전하기
                  </button>
                </div>
              ) : (
                <form onSubmit={handleGuess} className="w-full max-w-sm flex flex-col gap-4">
                  <div className="relative">
                    <input 
                      type="number" 
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="1~100 사이 숫자"
                      disabled={gameState.isThinking}
                      className="w-full bg-slate-900 border-2 border-slate-700 focus:border-blue-500 rounded-2xl px-6 py-4 text-2xl text-center outline-none transition-all disabled:opacity-50"
                      autoFocus
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">
                      <i className="fas fa-hashtag"></i>
                    </div>
                  </div>
                  <button 
                    type="submit"
                    disabled={gameState.isThinking || !inputValue}
                    className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 transition-all px-8 py-4 rounded-2xl font-bold text-lg shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {gameState.isThinking ? (
                      <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane"></i>
                        정답 확인
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400">
                <i className="fas fa-redo-alt"></i>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">시도 횟수</p>
                <p className="text-xl font-bold">{gameState.guesses.length}회</p>
              </div>
            </div>
            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                <i className="fas fa-history"></i>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">최근 입력</p>
                <p className="text-xl font-bold">
                  {gameState.guesses.length > 0 ? gameState.guesses[gameState.guesses.length - 1].value : '-'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: History Panel */}
        <div className="bg-slate-800 rounded-3xl border border-slate-700 flex flex-col h-[500px] lg:h-auto overflow-hidden shadow-xl">
          <div className="p-6 border-b border-slate-700 bg-slate-800/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between">
            <h3 className="font-bold text-slate-300 flex items-center gap-2">
              <i className="fas fa-list-ul text-blue-400"></i>
              기록 히스토리
            </h3>
            <span className="bg-slate-900 text-[10px] px-2 py-1 rounded-full text-slate-500 font-mono">
              LOGS
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {gameState.guesses.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-40 italic py-20">
                <i className="fas fa-ghost text-4xl mb-4"></i>
                <p>아직 시도한 기록이 없습니다.</p>
              </div>
            ) : (
              gameState.guesses.map((guess, idx) => (
                <div 
                  key={guess.timestamp} 
                  className={`p-4 rounded-2xl border flex items-center justify-between animate-slideUp ${
                    guess.value === gameState.target 
                      ? 'bg-green-500/10 border-green-500/50' 
                      : 'bg-slate-900 border-slate-700/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">
                      {idx + 1}
                    </span>
                    <span className="text-2xl font-black text-slate-200">{guess.value}</span>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${
                      guess.value > gameState.target ? 'text-rose-400' : 
                      guess.value < gameState.target ? 'text-amber-400' : 'text-green-400'
                    }`}>
                      {guess.feedback}
                    </p>
                    <p className="text-[10px] text-slate-600 uppercase tracking-tighter">
                      {new Date(guess.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={historyEndRef} />
          </div>
        </div>
      </div>

      <footer className="mt-auto py-8 text-center text-slate-600 text-sm">
        <p>© 2024 Gemini Number Quest • Powered by Google Gemini</p>
      </footer>

      {/* Tailwind Custom Animations */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
