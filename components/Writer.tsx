
import React, { useState, useCallback, useRef } from 'react';
import { findRhymes, generateNextSentence, generateSentencesForRhyme } from '../services/geminiService';
import { SparklesIcon, MusicNotesIcon, LoadingSpinner, BoldIcon, ItalicIcon, UnderlineIcon } from './Icons';
import type { RhymeWithExplanation } from '../types';

const Writer: React.FC = () => {
    const [text, setText] = useState<string>("<p>The sun descends, a painter's dream,</p><p>A canvas splashed with golden stream.</p>");
    const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
    const [theme, setTheme] = useState<string>('');
    const editorRef = useRef<HTMLDivElement>(null);

    // State for existing features
    const [rhymes, setRhymes] = useState<RhymeWithExplanation[]>([]);
    const [suggestion, setSuggestion] = useState<string>('');
    const [isLoadingRhymes, setIsLoadingRhymes] = useState<boolean>(false);
    const [isLoadingSuggestion, setIsLoadingSuggestion] = useState<boolean>(false);
    
    // State for the new Rhyme & Sentence Builder
    const [customWord, setCustomWord] = useState<string>('');
    const [customRhymes, setCustomRhymes] = useState<RhymeWithExplanation[]>([]);
    const [selectedRhyme, setSelectedRhyme] = useState<string>('');
    const [generatedSentences, setGeneratedSentences] = useState<string[]>([]);
    const [isLoadingCustomRhymes, setIsLoadingCustomRhymes] = useState<boolean>(false);
    const [isLoadingSentences, setIsLoadingSentences] = useState<boolean>(false);

    // Helper to strip HTML for AI processing
    const stripHtml = (html: string) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    };

    const handleFormat = (command: string) => {
        document.execCommand(command, false);
        editorRef.current?.focus();
    };

    const handleFindRhymes = useCallback(async () => {
        const plainText = stripHtml(text);
        const lastLine = plainText.trim().split('\n').pop() || '';
        const lastWord = lastLine.replace(/[^a-zA-Z\s]/g, "").trim().split(' ').pop();
        if (!lastWord) return;

        setIsLoadingRhymes(true);
        setRhymes([]);
        const result = await findRhymes(lastWord, selectedLanguage);
        setRhymes(result);
        setIsLoadingRhymes(false);
    }, [text, selectedLanguage]);
    
    const handleGenerateSentence = useCallback(async () => {
        const plainText = stripHtml(text);
        if (!plainText.trim()) return;
        setIsLoadingSuggestion(true);
        setSuggestion('');
        const result = await generateNextSentence(plainText, selectedLanguage, theme);
        setSuggestion(result);
        setIsLoadingSuggestion(false);
    }, [text, selectedLanguage, theme]);

    const appendSuggestion = () => {
        if (!suggestion) return;
        // Handle potential newlines from API response by creating separate paragraphs
        const newContent = `<p>${suggestion.replace(/\n/g, '</p><p>')}</p>`;
        setText(prev => `${prev}${newContent}`);
        setSuggestion('');
    };

    const handleFindCustomRhymes = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customWord.trim()) return;
        setIsLoadingCustomRhymes(true);
        setCustomRhymes([]);
        setSelectedRhyme('');
        setGeneratedSentences([]);
        const result = await findRhymes(customWord, selectedLanguage);
        setCustomRhymes(result);
        setIsLoadingCustomRhymes(false);
    };

    const handleRhymeSelect = async (rhyme: string) => {
        setSelectedRhyme(rhyme);
        setIsLoadingSentences(true);
        setGeneratedSentences([]);
        const sentences = await generateSentencesForRhyme(stripHtml(text), rhyme, selectedLanguage, theme);
        setGeneratedSentences(sentences);
        setIsLoadingSentences(false);
    };
    
    const appendSentence = (sentence: string) => {
        setText(prev => `${prev}<p>${sentence}</p>`);
        setGeneratedSentences([]);
        setSelectedRhyme('');
    };


    return (
        <div className="flex flex-col h-full p-4 md:p-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-500">
                    Rhyme & Reason AI
                </h1>
                <p className="text-slate-400 mt-2">Craft meaningful verses with AI inspired by quotes and aphorisms.</p>
                <div className="mt-4 max-w-xs mx-auto">
                    <label htmlFor="language-select" className="sr-only">Select Language</label>
                    <select 
                        id="language-select"
                        value={selectedLanguage}
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
                    >
                        <option value="Polski">Polski</option>
                        <option value="English">English</option>
                    </select>
                </div>
            </header>

            <div className="flex-grow flex flex-col gap-6">
                 <div className="relative flex-grow flex flex-col h-64 md:h-auto bg-slate-800 border-2 border-slate-700 rounded-lg focus-within:ring-2 focus-within:ring-cyan-500 transition-colors duration-300">
                    <div className="flex items-center gap-1 p-2 border-b border-slate-700">
                        <button title="Bold" onClick={() => handleFormat('bold')} className="p-2 rounded hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-100">
                            <BoldIcon className="h-5 w-5" />
                        </button>
                        <button title="Italic" onClick={() => handleFormat('italic')} className="p-2 rounded hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-100">
                            <ItalicIcon className="h-5 w-5" />
                        </button>
                        <button title="Underline" onClick={() => handleFormat('underline')} className="p-2 rounded hover:bg-slate-700 transition-colors text-slate-400 hover:text-slate-100">
                            <UnderlineIcon className="h-5 w-5" />
                        </button>
                    </div>
                    <div
                        ref={editorRef}
                        contentEditable={true}
                        onInput={(e) => setText(e.currentTarget.innerHTML)}
                        dangerouslySetInnerHTML={{ __html: text }}
                        data-placeholder="Let your words flow..."
                        className="w-full h-full p-4 overflow-y-auto resize-none focus:outline-none text-lg leading-relaxed"
                    />
                </div>

                <div className="mb-4">
                    <label htmlFor="theme-input" className="block text-sm font-medium text-slate-400 mb-2">
                        Specify a theme (optional)
                    </label>
                    <input
                        id="theme-input"
                        type="text"
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        placeholder="e.g., love, friendship, nature..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
                    />
                </div>
                
                <div className="flex flex-wrap gap-4 justify-center">
                    <button onClick={handleFindRhymes} disabled={isLoadingRhymes || !stripHtml(text).trim()} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105">
                        {isLoadingRhymes ? <LoadingSpinner className="h-5 w-5" /> : <MusicNotesIcon className="h-5 w-5" />}
                        <span>Find Creative Rhymes</span>
                    </button>
                    <button onClick={handleGenerateSentence} disabled={isLoadingSuggestion || !stripHtml(text).trim()} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105">
                        {isLoadingSuggestion ? <LoadingSpinner className="h-5 w-5" /> : <SparklesIcon className="h-5 w-5" />}
                        <span>Generate Rhyming Line</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[120px]">
                    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                        <h3 className="font-semibold text-violet-400 mb-2">Creative Rhyme Hub</h3>
                        {isLoadingRhymes && <p className="text-slate-400">Finding rhymes...</p>}
                        {!isLoadingRhymes && rhymes.length > 0 && (
                            <ul className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                {rhymes.map((item, index) => (
                                     <li key={index} className="text-sm">
                                        <strong className="font-semibold text-slate-200">{item.rhyme}</strong>
                                        <p className="text-xs text-slate-400 italic pl-2">{item.explanation}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                         {!isLoadingRhymes && rhymes.length === 0 && <p className="text-slate-500">No rhymes found yet. Click the button above!</p>}
                    </div>

                    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                        <h3 className="font-semibold text-cyan-400 mb-2">Poetic Next Line</h3>
                        {isLoadingSuggestion && <p className="text-slate-400">Generating line...</p>}
                        {!isLoadingSuggestion && suggestion && (
                           <div className="flex flex-col gap-2">
                             <p className="italic text-slate-300" dangerouslySetInnerHTML={{ __html: suggestion.replace(/\n/g, '<br />') }} />
                             <button onClick={appendSuggestion} className="self-start text-sm bg-slate-700 hover:bg-slate-600 text-cyan-300 font-semibold py-1 px-3 rounded-md transition-colors">
                                Add to text
                             </button>
                           </div>
                        )}
                        {!isLoadingSuggestion && !suggestion && <p className="text-slate-500">No suggestion yet. Click the button above!</p>}
                    </div>
                    
                    {/* New Rhyme & Sentence Builder */}
                    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 lg:col-span-1">
                        <h3 className="font-semibold text-emerald-400 mb-2">Rhyme & Sentence Builder</h3>
                        <form onSubmit={handleFindCustomRhymes} className="flex gap-2 mb-4">
                            <input
                                type="text"
                                value={customWord}
                                onChange={(e) => setCustomWord(e.target.value)}
                                placeholder="Enter a word..."
                                className="w-full bg-slate-700 px-3 py-1 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <button type="submit" disabled={isLoadingCustomRhymes} className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 text-white font-bold px-3 py-1 rounded-md">
                                {isLoadingCustomRhymes ? <LoadingSpinner className="h-5 w-5" /> : 'Find'}
                            </button>
                        </form>

                        {customRhymes.length > 0 && !selectedRhyme && (
                            <div>
                                <p className="text-sm text-slate-400 mb-2">Select a rhyme:</p>
                                <div className="flex flex-wrap gap-2">
                                    {customRhymes.map((item, index) => (
                                        <button 
                                            key={index} 
                                            onClick={() => handleRhymeSelect(item.rhyme)} 
                                            className="bg-slate-700 hover:bg-emerald-800 px-3 py-1 rounded-full text-sm transition-colors"
                                            title={item.explanation}
                                        >
                                            {item.rhyme}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {isLoadingSentences && <p className="text-slate-400">Generating sentences for "{selectedRhyme}"...</p>}

                        {generatedSentences.length > 0 && (
                            <div className="space-y-3">
                                <p className="text-sm text-slate-400">Suggestions for "{selectedRhyme}":</p>
                                {generatedSentences.map((sentence, index) => (
                                    <div key={index} className="flex items-start gap-2">
                                        <p className="italic text-slate-300 flex-grow">"{sentence}"</p>
                                        <button onClick={() => appendSentence(sentence)} className="flex-shrink-0 text-xs bg-slate-700 hover:bg-slate-600 text-emerald-300 font-semibold py-1 px-2 rounded-md transition-colors">
                                            Add
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Writer;
