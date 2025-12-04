import React, { useState } from 'react';
import { IGData, IGSection, LinkItem, Person, OfficeHour } from '../types';
import { enhanceText, generateCareerPaths, findRelatedResources, SearchResult } from '../services/geminiService';
import { Sparkles, Plus, Trash2, ArrowUp, ArrowDown, GripVertical, Save, Loader2, AlertTriangle, X, Search, Globe, Clock, Calendar as CalendarIcon } from 'lucide-react';

interface EditorProps {
  section: IGSection;
  data: IGData;
  onChange: (newData: IGData) => void;
  onSave: () => void;
}

// Confirmation Modal Component
const ConfirmationModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
  message: string;
}> = ({ isOpen, onClose, onConfirm, message }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform scale-100 transition-all">
        <div className="p-6 text-center">
           <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mx-auto mb-4 animate-bounce">
             <AlertTriangle className="w-8 h-8 text-red-600" />
           </div>
           <h3 className="text-xl font-bold text-slate-900 mb-2">Wait, really?</h3>
           <p className="text-slate-500">{message}</p>
        </div>
        <div className="bg-slate-50 px-6 py-4 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-700 font-bold hover:bg-slate-100 transition-colors"
          >
            Nah, keep it
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all hover:scale-105"
          >
            Yes, delete it
          </button>
        </div>
      </div>
    </div>
  );
};

// Search Results Modal
const SearchResultsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  results: SearchResult[];
  onAdd: (result: SearchResult) => void;
  isSearching: boolean;
}> = ({ isOpen, onClose, results, onAdd, isSearching }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
       <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-indigo-600 text-white">
             <h3 className="font-bold flex items-center"><Sparkles className="w-4 h-4 mr-2" /> AI Magic Search</h3>
             <button onClick={onClose}><X className="w-5 h-5 opacity-80 hover:opacity-100" /></button>
          </div>
          <div className="p-4 overflow-y-auto flex-1 bg-slate-50">
             {isSearching ? (
                <div className="flex flex-col items-center justify-center py-8 space-y-4">
                   <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                   <p className="text-sm text-slate-500 font-medium">Scouring the web for gems...</p>
                </div>
             ) : results.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                   <Globe className="w-12 h-12 mx-auto mb-2 opacity-20" />
                   <p>No results found. Try a different topic?</p>
                </div>
             ) : (
                <div className="space-y-3">
                   {results.map((res, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                         <div className="flex justify-between items-start gap-3">
                            <div className="flex-1">
                               <h4 className="font-semibold text-slate-800 text-sm leading-tight mb-1">{res.title}</h4>
                               <a href={res.url} target="_blank" rel="noreferrer" className="text-xs text-indigo-500 hover:underline truncate block">{res.url}</a>
                            </div>
                            <button 
                              onClick={() => onAdd(res)}
                              className="px-3 py-1.5 bg-slate-100 text-indigo-600 rounded-lg text-xs font-bold hover:bg-indigo-600 hover:text-white transition-colors"
                            >
                              Add
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             )}
          </div>
       </div>
    </div>
  );
};

const Editor: React.FC<EditorProps> = ({ section, data, onChange, onSave }) => {
  const [isEnhancing, setIsEnhancing] = useState<string | null>(null);
  
  // State for delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{ field: keyof IGData; index: number; name?: string } | null>(null);

  // State for search grounding
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleTextChange = (field: keyof IGData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleEnhance = async (field: keyof IGData, context: string) => {
    setIsEnhancing(field as string);
    const currentText = data[field] as string;
    const improvedText = await enhanceText(currentText, context);
    handleTextChange(field, improvedText);
    setIsEnhancing(null);
  };

  const handleEnhanceComplex = async (field: keyof IGData, index: number, subField: string, context: string) => {
    const id = `${field}-${index}`;
    setIsEnhancing(id);
    const arr = [...(data[field] as any[])];
    const currentText = arr[index][subField];
    const improvedText = await enhanceText(currentText, context);
    arr[index] = { ...arr[index], [subField]: improvedText };
    onChange({ ...data, [field]: arr });
    setIsEnhancing(null);
  };

  const handleArrayChange = (field: keyof IGData, index: number, value: string) => {
    const arr = [...(data[field] as string[])];
    arr[index] = value;
    onChange({ ...data, [field]: arr });
  };

  const addItem = (field: keyof IGData, emptyValue: any) => {
    const arr = [...(data[field] as any[])];
    arr.push(emptyValue);
    onChange({ ...data, [field]: arr });
  };

  const requestDelete = (field: keyof IGData, index: number, name?: string) => {
    setDeleteTarget({ field, index, name });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const { field, index } = deleteTarget;
    const arr = [...(data[field] as any[])];
    arr.splice(index, 1);
    onChange({ ...data, [field]: arr });
    setDeleteTarget(null);
  };

  const moveItem = (field: keyof IGData, index: number, direction: 'up' | 'down') => {
    const arr = [...(data[field] as any[])];
    if (direction === 'up' && index > 0) {
      [arr[index], arr[index - 1]] = [arr[index - 1], arr[index]];
    } else if (direction === 'down' && index < arr.length - 1) {
      [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
    }
    onChange({ ...data, [field]: arr });
  };

  const handleComplexItemChange = (field: keyof IGData, index: number, subField: string, value: string) => {
    const arr = [...(data[field] as any[])];
    arr[index] = { ...arr[index], [subField]: value };
    onChange({ ...data, [field]: arr });
  };

  // Improved Time Logic
  const handleTimeChange = (index: number, newStart: string, newEnd: string) => {
    const arr = [...data.officeHours];
    arr[index] = { ...arr[index], time: `${newStart} - ${newEnd} IST` };
    onChange({ ...data, officeHours: arr });
  };

  const getTimeParts = (timeStr: string) => {
     // Simple parser for "19:00 - 20:00 IST"
     const parts = timeStr.replace(' IST', '').split('-').map(s => s.trim());
     return { start: parts[0] || '09:00', end: parts[1] || '10:00' };
  };

  const generateCareers = async () => {
    setIsEnhancing('careers');
    const suggestions = await generateCareerPaths(data.name);
    if (suggestions.length > 0) {
       const current = new Set(data.careers);
       suggestions.forEach(s => current.add(s));
       onChange({ ...data, careers: Array.from(current) });
    }
    setIsEnhancing(null);
  }

  // Search Grounding Logic
  const openSearch = async () => {
    setIsSearchModalOpen(true);
    setIsSearching(true);
    // Use the IG Name + "Best Resources" as a query default
    const query = `${data.name} development best resources blogs tutorials`;
    const results = await findRelatedResources(query);
    setSearchResults(results);
    setIsSearching(false);
  };

  const addSearchResult = (res: SearchResult) => {
    const newItem: LinkItem = {
      id: Date.now().toString(),
      title: res.title,
      url: res.url,
      description: 'Automatically discovered via Gemini.'
    };
    addItem('blogs', newItem);
    setIsSearchModalOpen(false);
  };

  const renderSectionContent = () => {
    switch (section) {
      case IGSection.ABOUT:
        return (
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">IG Name</label>
              <input 
                type="text" 
                value={data.name} 
                onChange={(e) => handleTextChange('name', e.target.value)}
                className="w-full p-3 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-semibold text-lg"
              />
            </div>
            
            {[
              { key: 'description', label: 'The "Elevator Pitch" (Short Description)', rows: 3 },
              { key: 'mission', label: 'Our Mission (The Why)', rows: 4 },
              { key: 'vision', label: 'Our Vision (The Future)', rows: 4 }
            ].map(({ key, label, rows }) => (
              <div key={key}>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-bold text-slate-700">{label}</label>
                  <button 
                    onClick={() => handleEnhance(key as keyof IGData, label)}
                    disabled={!!isEnhancing}
                    className="flex items-center px-2 py-1 bg-indigo-50 rounded-lg text-xs font-bold text-indigo-600 hover:bg-indigo-100 disabled:opacity-50 transition-colors"
                  >
                    {isEnhancing === key ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                    Polsh It
                  </button>
                </div>
                <textarea 
                  rows={rows}
                  value={data[key as keyof IGData] as string} 
                  onChange={(e) => handleTextChange(key as keyof IGData, e.target.value)}
                  className="w-full p-4 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 text-sm leading-relaxed transition-all"
                />
              </div>
            ))}
          </div>
        );

      case IGSection.PREREQUISITES:
        return (
          <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
             <div className="flex justify-between items-center mb-4 bg-indigo-50 p-4 rounded-xl">
                <p className="text-sm text-indigo-800 font-medium">What superpowers do they need first?</p>
                <button 
                  onClick={() => addItem('prerequisites', '')}
                  className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:bg-indigo-700 transition-all flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Skill
                </button>
             </div>
             <div className="space-y-3">
              {data.prerequisites.length === 0 && (
                  <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                      <p className="text-slate-400 font-medium">No prerequisites? Everyone is welcome!</p>
                  </div>
              )}
              {data.prerequisites.map((req, idx) => (
                <div key={idx} className="flex gap-3 items-center group">
                  <div className="h-8 w-8 flex-shrink-0 flex items-center justify-center bg-slate-100 rounded-full text-sm font-bold text-slate-500 border border-slate-200">
                      {idx + 1}
                  </div>
                  <input 
                      type="text" 
                      value={req}
                      onChange={(e) => handleArrayChange('prerequisites', idx, e.target.value)}
                      className="flex-1 p-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all"
                      placeholder="e.g., Basic HTML knowledge"
                  />
                  <button 
                      onClick={() => requestDelete('prerequisites', idx, 'this requirement')} 
                      className="h-10 w-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      title="Remove requirement"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
             </div>
          </div>
        );

      case IGSection.CAREERS:
         return (
          <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 bg-purple-50 p-4 rounded-xl border border-purple-100">
                <p className="text-sm text-purple-900 font-medium">Where can this path take them?</p>
                <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                      onClick={generateCareers}
                      disabled={!!isEnhancing}
                      className="flex-1 sm:flex-none px-4 py-2 bg-white text-purple-600 rounded-lg text-sm font-bold shadow-sm border border-purple-200 hover:bg-purple-600 hover:text-white transition-all flex items-center justify-center disabled:opacity-50"
                    >
                      {isEnhancing === 'careers' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                      Inspire Me
                    </button>
                    <button 
                      onClick={() => addItem('careers', '')}
                      className="flex-1 sm:flex-none px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-purple-700 transition-all flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Role
                    </button>
                </div>
             </div>
             <div className="flex flex-wrap gap-3">
              {data.careers.map((career, idx) => (
                <div key={idx} className="flex items-center bg-white rounded-full pl-4 pr-1 py-1 border-2 border-slate-100 shadow-sm hover:border-purple-200 transition-colors">
                   <input 
                      className="bg-transparent border-none focus:ring-0 text-sm font-medium w-40 text-slate-700 placeholder-slate-400"
                      value={career}
                      onChange={(e) => handleArrayChange('careers', idx, e.target.value)}
                      placeholder="Role name..."
                   />
                   <button 
                     onClick={() => requestDelete('careers', idx, career)} 
                     className="bg-slate-100 text-slate-400 hover:bg-red-500 hover:text-white p-1.5 rounded-full ml-1 transition-all"
                   >
                     <Trash2 className="w-3 h-3" />
                   </button>
                </div>
              ))}
             </div>
          </div>
        );

      case IGSection.FOUNDATION:
        return (
          <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center">
               <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-blue-500">
                 <Globe className="w-8 h-8" />
               </div>
               <h3 className="text-lg font-bold text-blue-900 mb-2">The "Start Here" Deck</h3>
               <p className="text-sm text-blue-700 mb-6 max-w-md mx-auto">Provide a link to your Google Slides or PDF presentation that explains everything a newcomer needs to know.</p>
               
               <input 
                type="url" 
                value={data.foundationDeckUrl} 
                onChange={(e) => handleTextChange('foundationDeckUrl', e.target.value)}
                placeholder="https://docs.google.com/presentation/..."
                className="w-full p-3 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-center font-medium text-blue-800 placeholder-blue-300"
              />
            </div>
          </div>
        );

      case IGSection.BLOGS:
        return (
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
               <div>
                 <h3 className="font-bold text-slate-800">Knowledge Base</h3>
                 <p className="text-xs text-slate-500">Curated list of must-reads.</p>
               </div>
               <div className="flex gap-2">
                 <button onClick={openSearch} className="px-4 py-2 bg-white border border-indigo-200 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-50 hover:border-indigo-300 transition-all flex items-center shadow-sm">
                    <Search className="w-4 h-4 mr-2" />
                    Magic Find
                  </button>
                  <button onClick={() => addItem('blogs', { id: Date.now().toString(), title: '', url: '', description: '' })} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all flex items-center shadow-md">
                    <Plus className="w-4 h-4 mr-1" /> Add Link
                  </button>
               </div>
            </div>
            
            <div className="grid gap-4">
              {data.blogs.map((blog, idx) => (
                <div key={blog.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all relative group">
                  <div className="absolute right-3 top-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm p-1 rounded-lg">
                     <button onClick={() => moveItem('blogs', idx, 'up')} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"><ArrowUp className="w-4 h-4" /></button>
                     <button onClick={() => moveItem('blogs', idx, 'down')} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"><ArrowDown className="w-4 h-4" /></button>
                     <button onClick={() => requestDelete('blogs', idx, blog.title)} className="p-1.5 hover:bg-red-50 text-red-400 hover:text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <input 
                        placeholder="Article Title"
                        value={blog.title}
                        onChange={(e) => handleComplexItemChange('blogs', idx, 'title', e.target.value)}
                        className="font-bold text-lg text-slate-900 border-none p-0 focus:ring-0 w-full placeholder-slate-300"
                      />
                      <input 
                        placeholder="https://..."
                        value={blog.url}
                        onChange={(e) => handleComplexItemChange('blogs', idx, 'url', e.target.value)}
                        className="text-xs text-indigo-500 font-mono border-none p-0 focus:ring-0 w-full placeholder-indigo-200"
                      />
                    </div>
                     
                     <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Summary</label>
                            <button 
                              onClick={() => handleEnhanceComplex('blogs', idx, 'description', `Summarize this resource for a student: ${blog.title}`)}
                              disabled={!!isEnhancing}
                              className="flex items-center text-[10px] font-bold text-indigo-500 hover:text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full disabled:opacity-50"
                            >
                              {isEnhancing === `blogs-${idx}` ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                              AI Summarize
                            </button>
                        </div>
                        <textarea 
                          placeholder="Why is this link awesome?"
                          value={blog.description}
                          rows={2}
                          onChange={(e) => handleComplexItemChange('blogs', idx, 'description', e.target.value)}
                          className="w-full text-sm text-slate-600 bg-transparent border-none focus:ring-0 p-0 resize-none placeholder-slate-300"
                        />
                     </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case IGSection.PEOPLE:
        return (
           <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
             <div className="flex justify-between items-center mb-2">
                <p className="text-sm font-medium text-slate-500">Who are the rockstars in this field?</p>
                <button onClick={() => addItem('peopleToFollow', { id: Date.now().toString(), name: '', role: '', linkedInUrl: '' })} className="text-white bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center transition-colors">
                   <Plus className="w-4 h-4 mr-1"/> Add Person
                </button>
             </div>
             <div className="grid gap-3">
              {data.peopleToFollow.map((person, idx) => (
                  <div key={person.id} className="flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all">
                    <div className="cursor-move text-slate-300 hover:text-slate-500"><GripVertical className="w-5 h-5" /></div>
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Name</label>
                          <input placeholder="Name" value={person.name} onChange={(e) => handleComplexItemChange('peopleToFollow', idx, 'name', e.target.value)} className="w-full text-sm font-semibold border-b border-slate-200 focus:border-indigo-500 focus:outline-none py-1" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Role</label>
                          <input placeholder="Ex: React Core Team" value={person.role} onChange={(e) => handleComplexItemChange('peopleToFollow', idx, 'role', e.target.value)} className="w-full text-sm border-b border-slate-200 focus:border-indigo-500 focus:outline-none py-1" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-slate-400 font-bold uppercase">LinkedIn / Twitter</label>
                          <input placeholder="https://..." value={person.linkedInUrl} onChange={(e) => handleComplexItemChange('peopleToFollow', idx, 'linkedInUrl', e.target.value)} className="w-full text-sm text-blue-500 border-b border-slate-200 focus:border-indigo-500 focus:outline-none py-1" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1 border-l border-slate-100 pl-3">
                        <button onClick={() => moveItem('peopleToFollow', idx, 'up')} className="text-slate-300 hover:text-indigo-600 p-1"><ArrowUp className="w-3 h-3" /></button>
                        <button onClick={() => moveItem('peopleToFollow', idx, 'down')} className="text-slate-300 hover:text-indigo-600 p-1"><ArrowDown className="w-3 h-3" /></button>
                        <button onClick={() => requestDelete('peopleToFollow', idx, person.name)} className="text-red-300 hover:text-red-600 p-1"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  </div>
              ))}
             </div>
           </div>
        );

      case IGSection.TEAM:
        return (
           <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
              <div className="flex justify-end">
                <button onClick={() => addItem('team', { id: Date.now().toString(), name: '', role: 'Mentor', imageUrl: '' })} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-md transition-all flex items-center">
                   <Plus className="w-4 h-4 mr-1"/> Add Team Member
                </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.team.map((member, idx) => (
                  <div key={member.id} className="p-5 border border-slate-200 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all relative">
                    <button onClick={() => requestDelete('team', idx, member.name)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    <div className="flex gap-4 items-start mb-4">
                        <div className="w-12 h-12 rounded-full bg-slate-100 border-2 border-white shadow-sm overflow-hidden flex-shrink-0">
                           {member.imageUrl ? (
                             <img src={member.imageUrl} alt="" className="w-full h-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-300"><Sparkles className="w-5 h-5" /></div>
                           )}
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] text-slate-400 font-bold uppercase block">Name</label>
                          <input value={member.name} onChange={(e) => handleComplexItemChange('team', idx, 'name', e.target.value)} className="w-full font-bold text-slate-800 border-none p-0 focus:ring-0 placeholder-slate-300" placeholder="Member Name" />
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Role</label>
                          <div className="relative">
                            <select value={member.role} onChange={(e) => handleComplexItemChange('team', idx, 'role', e.target.value)} className="w-full text-sm border-slate-200 rounded-lg bg-slate-50 py-2 pl-3 pr-8 focus:border-indigo-500 focus:ring-indigo-500 font-medium">
                              <option value="IG Lead">IG Lead 👑</option>
                              <option value="Mentor">Mentor 🎓</option>
                              <option value="Thinktank">Thinktank 🧠</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Photo URL</label>
                          <input value={member.imageUrl} onChange={(e) => handleComplexItemChange('team', idx, 'imageUrl', e.target.value)} className="w-full text-xs border border-slate-200 p-2 rounded-lg focus:border-indigo-500 focus:outline-none" placeholder="https://..." />
                        </div>
                    </div>
                  </div>
              ))}
             </div>
           </div>
        );

        case IGSection.OFFICE_HOURS:
          return (
             <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
                <div className="bg-orange-50 border border-orange-100 p-5 rounded-2xl flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-orange-900">Weekly Schedule</h3>
                    <p className="text-xs text-orange-700 opacity-80">When can learners connect with you?</p>
                  </div>
                  <button onClick={() => addItem('officeHours', { id: Date.now().toString(), day: 'Monday', time: '18:00 - 19:00 IST', mentorName: '' })} className="bg-white text-orange-600 hover:bg-orange-100 border border-orange-200 px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center">
                     <Plus className="w-4 h-4 mr-1"/> Add Slot
                  </button>
               </div>
               
               <div className="grid gap-4">
                {data.officeHours.map((oh, idx) => {
                    const { start, end } = getTimeParts(oh.time);
                    return (
                      <div key={oh.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-2">
                             <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><CalendarIcon className="w-4 h-4" /></div>
                             <span className="font-bold text-slate-700">Slot #{idx + 1}</span>
                           </div>
                           <button onClick={() => requestDelete('officeHours', idx, `Office Hour on ${oh.day}`)} className="text-slate-300 hover:text-red-500 transition-colors p-1"><Trash2 className="w-4 h-4" /></button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                           {/* Day Selector */}
                           <div className="md:col-span-4">
                              <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Day of Week</label>
                              <select 
                                value={oh.day} 
                                onChange={(e) => handleComplexItemChange('officeHours', idx, 'day', e.target.value)} 
                                className="w-full font-semibold text-slate-800 border-slate-200 rounded-xl bg-slate-50 focus:ring-orange-500 focus:border-orange-500 py-2.5"
                              >
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                              </select>
                           </div>

                           {/* Mentor Name */}
                           <div className="md:col-span-8">
                              <label className="text-[10px] uppercase font-bold text-slate-400 mb-1 block">Host / Mentor</label>
                              <input 
                                value={oh.mentorName} 
                                onChange={(e) => handleComplexItemChange('officeHours', idx, 'mentorName', e.target.value)} 
                                className="w-full font-semibold text-slate-800 border-slate-200 rounded-xl focus:ring-orange-500 focus:border-orange-500 py-2.5 placeholder-slate-300" 
                                placeholder="Who is hosting?" 
                              />
                           </div>
                           
                           {/* Time Range UI */}
                           <div className="md:col-span-12 bg-slate-50 p-3 rounded-xl border border-slate-100">
                             <label className="text-[10px] uppercase font-bold text-slate-400 mb-2 block flex items-center"><Clock className="w-3 h-3 mr-1" /> Time Range (IST)</label>
                             <div className="flex items-center gap-3">
                                <div className="flex-1 relative">
                                   <input 
                                     type="time" 
                                     value={start} 
                                     onChange={(e) => handleTimeChange(idx, e.target.value, end)}
                                     className="w-full border-slate-200 rounded-lg text-sm font-medium focus:border-orange-500 focus:ring-0"
                                   />
                                   <span className="absolute right-8 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">Start</span>
                                </div>
                                <div className="text-slate-300 font-bold">-</div>
                                <div className="flex-1 relative">
                                   <input 
                                     type="time" 
                                     value={end} 
                                     onChange={(e) => handleTimeChange(idx, start, e.target.value)}
                                     className="w-full border-slate-200 rounded-lg text-sm font-medium focus:border-orange-500 focus:ring-0"
                                   />
                                   <span className="absolute right-8 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">End</span>
                                </div>
                             </div>
                           </div>
                        </div>
                      </div>
                    );
                 })}
               </div>
             </div>
          );

      default:
        return <div>Select a section to edit</div>;
    }
  };

  return (
    <>
      <ConfirmationModal 
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        message={deleteTarget ? `Are you sure you want to delete ${deleteTarget.name ? `"${deleteTarget.name}"` : 'this item'}?` : ''}
      />
      
      <SearchResultsModal 
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        results={searchResults}
        onAdd={addSearchResult}
        isSearching={isSearching}
      />

      <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-white/50 backdrop-blur-sm flex justify-between items-center z-10">
          <h2 className="text-lg font-bold text-slate-800 flex items-center">
            <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-md text-xs uppercase tracking-wider mr-2 border border-indigo-200">{section}</span>
          </h2>
          <button 
            onClick={onSave}
            className="flex items-center px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all text-sm font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
          {renderSectionContent()}
        </div>
      </div>
    </>
  );
};

export default Editor;