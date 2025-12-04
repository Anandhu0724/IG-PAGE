import React, { useState, useEffect } from 'react';
import { IGData, IGSection, LinkItem, Person, OfficeHour } from '../types';
import { enhanceText, generateCareerPaths, findRelatedResources, SearchResult } from '../services/geminiService';
import { Sparkles, Plus, Trash2, ArrowUp, ArrowDown, GripVertical, Save, Loader2, AlertTriangle, X, Search, Globe, Clock, Calendar as CalendarIcon, Users, Pencil, Linkedin } from 'lucide-react';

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

// Team Member Modal Component
const TeamMemberModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (member: Person) => void;
  initialMember: Person | null;
}> = ({ isOpen, onClose, onSave, initialMember }) => {
  const defaultMember: Person = { id: '', name: '', role: 'Mentor', imageUrl: '', linkedInUrl: '' };
  const [member, setMember] = useState<Person>(defaultMember);

  useEffect(() => {
    if (isOpen) {
      setMember(initialMember ? { ...initialMember } : { ...defaultMember });
    }
  }, [initialMember, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-indigo-600 text-white">
           <h3 className="font-bold flex items-center">
             <Users className="w-4 h-4 mr-2" /> 
             {initialMember ? 'Edit Team Member' : 'Add Team Member'}
           </h3>
           <button onClick={onClose}><X className="w-5 h-5 opacity-80 hover:opacity-100" /></button>
        </div>
        
        <div className="p-6 space-y-4">
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Name</label>
                <input 
                    value={member.name} 
                    onChange={e => setMember({...member, name: e.target.value})}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-semibold"
                    placeholder="Jane Doe"
                    autoFocus
                />
            </div>
            
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Role</label>
                <select 
                    value={member.role} 
                    onChange={e => setMember({...member, role: e.target.value})}
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                    <option value="IG Lead">IG Lead 👑</option>
                    <option value="Mentor">Mentor 🎓</option>
                    <option value="Thinktank">Thinktank 🧠</option>
                </select>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Photo URL</label>
                <div className="flex gap-3">
                    <input 
                        value={member.imageUrl || ''} 
                        onChange={e => setMember({...member, imageUrl: e.target.value})}
                        className="flex-1 p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-xs font-mono"
                        placeholder="https://..."
                    />
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0 overflow-hidden border border-slate-200">
                        {member.imageUrl ? <img src={member.imageUrl} className="w-full h-full object-cover" alt="Preview" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><Sparkles className="w-4 h-4" /></div>}
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">LinkedIn URL</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Linkedin className="w-3 h-3" />
                  </div>
                  <input 
                      value={member.linkedInUrl || ''} 
                      onChange={e => setMember({...member, linkedInUrl: e.target.value})}
                      className="w-full pl-8 p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-xs font-mono"
                      placeholder="https://linkedin.com/in/..."
                  />
                </div>
            </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium text-sm">Cancel</button>
            <button 
                onClick={() => onSave(member)} 
                className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg font-bold text-sm shadow-sm disabled:opacity-50"
                disabled={!member.name}
            >
                Save Member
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

  // State for Team Modal
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<{ index: number, member: Person } | null>(null);

  // State for Drag and Drop
  const [dragItem, setDragItem] = useState<{ field: keyof IGData; index: number } | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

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

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, field: keyof IGData, index: number) => {
    setDragItem({ field, index });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  }

  const handleDrop = (e: React.DragEvent, field: keyof IGData, index: number) => {
    e.preventDefault();
    setDragOverIndex(null);
    if (!dragItem || dragItem.field !== field) return;

    if (dragItem.index === index) {
        setDragItem(null);
        return;
    }

    const arr = [...(data[field] as any[])];
    const itemToMove = arr[dragItem.index];
    
    // Remove from old index
    arr.splice(dragItem.index, 1);
    // Insert at new index
    arr.splice(index, 0, itemToMove);
    
    onChange({ ...data, [field]: arr });
    setDragItem(null);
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
    // Include the IG Description for better context
    const descSnippet = data.description.substring(0, 150);
    const query = `For ${data.name} Interest Group: ${descSnippet}. Find best learning resources, popular blogs, and tutorials for beginners.`;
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

  // Team Modal Logic
  const openAddTeamMember = () => {
    setEditingTeamMember(null);
    setIsTeamModalOpen(true);
  };

  const openEditTeamMember = (index: number) => {
    setEditingTeamMember({ index, member: data.team[index] });
    setIsTeamModalOpen(true);
  };

  const handleSaveTeamMember = (member: Person) => {
    const newTeam = [...data.team];
    if (editingTeamMember) {
      // Update existing
      newTeam[editingTeamMember.index] = member;
    } else {
      // Add new
      newTeam.push({ ...member, id: Date.now().toString() });
    }
    onChange({ ...data, team: newTeam });
    setIsTeamModalOpen(false);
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
                    Polish It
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
                 <p className="text-xs text-slate-500">Curated list of must-reads. Drag to reorder.</p>
               </div>
               <div className="flex gap-2">
                 <button 
                    onClick={openSearch} 
                    title="Automatically find relevant articles using AI based on IG name and description"
                    className="px-4 py-2 bg-white border border-indigo-200 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-50 hover:border-indigo-300 transition-all flex items-center shadow-sm"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Magic Find
                  </button>
                  <button 
                    onClick={() => addItem('blogs', { id: Date.now().toString(), title: '', url: '', description: '' })} 
                    title="Add a new blog entry manually"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all flex items-center shadow-md"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Link
                  </button>
               </div>
            </div>
            
            <div className="grid gap-4">
              {data.blogs.map((blog, idx) => (
                <div 
                  key={blog.id} 
                  draggable
                  onDragStart={(e) => handleDragStart(e, 'blogs', idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'blogs', idx)}
                  className={`bg-white p-5 rounded-2xl border shadow-sm hover:shadow-md transition-all relative group 
                    ${dragItem?.field === 'blogs' && dragItem?.index === idx ? 'opacity-40 border-dashed border-indigo-400' : 'border-slate-200'}
                    ${dragOverIndex === idx && dragItem?.field === 'blogs' ? 'border-indigo-500 ring-2 ring-indigo-100' : ''}
                  `}
                >
                  <div className="absolute right-3 top-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm p-1 rounded-lg z-10">
                     <div className="cursor-move p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600" title="Drag to reorder">
                        <GripVertical className="w-4 h-4" />
                     </div>
                     <button 
                      onClick={() => requestDelete('blogs', idx, blog.title)} 
                      title="Delete this blog"
                      className="p-1.5 hover:bg-red-50 text-red-400 hover:text-red-500 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
                              title="Use AI to write a summary"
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
                <p className="text-sm font-medium text-slate-500">Who are the rockstars in this field? Drag to reorder.</p>
                <button 
                  onClick={() => addItem('peopleToFollow', { id: Date.now().toString(), name: '', role: '', linkedInUrl: '' })} 
                  title="Add a new person to follow"
                  className="text-white bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center transition-colors"
                >
                   <Plus className="w-4 h-4 mr-1"/> Add Person
                </button>
             </div>
             <div className="grid gap-3">
              {data.peopleToFollow.map((person, idx) => (
                  <div 
                    key={person.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, 'peopleToFollow', idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'peopleToFollow', idx)}
                    className={`flex items-center gap-3 p-4 bg-white border rounded-2xl shadow-sm hover:shadow-md transition-all 
                        ${dragItem?.field === 'peopleToFollow' && dragItem?.index === idx ? 'opacity-40 border-dashed border-indigo-400' : 'border-slate-200'}
                        ${dragOverIndex === idx && dragItem?.field === 'peopleToFollow' ? 'border-indigo-500 ring-2 ring-indigo-100' : ''}
                    `}
                  >
                    <div className="cursor-move text-slate-300 hover:text-slate-500" title="Drag to reorder"><GripVertical className="w-5 h-5" /></div>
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
                        <button 
                          onClick={() => requestDelete('peopleToFollow', idx, person.name)} 
                          title="Delete this person"
                          className="text-red-300 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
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
                <button 
                  onClick={openAddTeamMember} 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-md transition-all flex items-center"
                >
                   <Plus className="w-4 h-4 mr-1"/> Add Team Member
                </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.team.map((member, idx) => (
                  <div key={member.id} className="p-5 border border-slate-200 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all relative group">
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button 
                        onClick={() => openEditTeamMember(idx)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit member"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => requestDelete('team', idx, member.name)} 
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex gap-4 items-center">
                        <div className="w-14 h-14 rounded-full bg-slate-100 border-2 border-slate-100 shadow-inner overflow-hidden flex-shrink-0">
                           {member.imageUrl ? (
                             <img src={member.imageUrl} alt="" className="w-full h-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-300"><Users className="w-6 h-6" /></div>
                           )}
                        </div>
                        <div className="flex-1 pr-12">
                          <h4 className="font-bold text-slate-800 text-lg leading-tight">{member.name || 'Unnamed Member'}</h4>
                          <span className="inline-block px-2 py-0.5 mt-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-md uppercase tracking-wider">
                            {member.role}
                          </span>
                        </div>
                    </div>
                    
                    {member.linkedInUrl && (
                      <div className="mt-3 pt-3 border-t border-slate-50 flex items-center text-xs text-slate-400">
                        <Linkedin className="w-3 h-3 mr-1" /> 
                        <span className="truncate">{member.linkedInUrl}</span>
                      </div>
                    )}
                  </div>
              ))}
             </div>
           </div>
        );

      case IGSection.OFFICE_HOURS:
          return (
             <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
                {/* Header with pizzazz */}
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-200/20 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="relative z-10">
                    <h3 className="text-xl font-black text-orange-900 flex items-center">
                       <Clock className="w-6 h-6 mr-2 text-orange-500" />
                       Weekly Hangouts
                    </h3>
                    <p className="text-sm text-orange-700 font-medium mt-1">Set the time for magic to happen! ⚡️</p>
                  </div>
                  
                  <button 
                    onClick={() => addItem('officeHours', { id: Date.now().toString(), day: 'Wednesday', time: '18:00 - 19:00 IST', mentorName: '' })} 
                    className="relative z-10 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-orange-500/30 transition-all hover:scale-105 active:scale-95 flex items-center"
                  >
                     <Plus className="w-5 h-5 mr-2"/> Add New Slot
                  </button>
               </div>
               
               <div className="grid gap-6">
                {data.officeHours.map((oh, idx) => {
                    const { start, end } = getTimeParts(oh.time);
                    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                    
                    return (
                      <div key={oh.id} className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm hover:border-orange-200 hover:shadow-xl transition-all group relative overflow-hidden">
                        {/* Decorative background number */}
                        <div className="absolute -right-4 -top-6 text-9xl font-black text-slate-50 opacity-50 select-none group-hover:text-orange-50 transition-colors">
                           {idx + 1}
                        </div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-6">
                               <div className="inline-flex items-center px-3 py-1 rounded-lg bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider">
                                 Session {idx + 1}
                               </div>
                               <button 
                                 onClick={() => requestDelete('officeHours', idx, `Office Hour on ${oh.day}`)} 
                                 className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                 title="Remove Slot"
                               >
                                 <Trash2 className="w-4 h-4" />
                               </button>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               {/* Day Selector - Visual */}
                               <div>
                                  <label className="text-xs uppercase font-bold text-slate-400 mb-2 block flex items-center">
                                    <CalendarIcon className="w-3 h-3 mr-1.5" /> Day of Week
                                  </label>
                                  <div className="flex flex-wrap gap-2">
                                     {days.map((day) => (
                                       <button
                                          key={day}
                                          onClick={() => handleComplexItemChange('officeHours', idx, 'day', day)}
                                          className={`
                                            px-3 py-2 rounded-xl text-xs font-bold transition-all border
                                            ${oh.day === day 
                                              ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-200 transform scale-105' 
                                              : 'bg-white text-slate-500 border-slate-200 hover:border-orange-300 hover:text-orange-500'}
                                          `}
                                          title={`Select ${day}`}
                                       >
                                          {day.substring(0, 3)}
                                       </button>
                                     ))}
                                  </div>
                               </div>

                               {/* Mentor Name */}
                               <div>
                                  <label className="text-xs uppercase font-bold text-slate-400 mb-2 block flex items-center">
                                    <Users className="w-3 h-3 mr-1.5" /> Hosted By
                                  </label>
                                  <input 
                                    value={oh.mentorName} 
                                    onChange={(e) => handleComplexItemChange('officeHours', idx, 'mentorName', e.target.value)} 
                                    className="w-full font-bold text-slate-700 border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 py-3 px-4 placeholder-slate-300 transition-all" 
                                    placeholder="e.g. Iron Man" 
                                  />
                               </div>
                               
                               {/* Time Range UI - Enhanced */}
                               <div className="md:col-span-2 bg-slate-50/80 p-5 rounded-2xl border border-slate-200 group-hover:bg-orange-50/50 group-hover:border-orange-100 transition-colors">
                                 <label className="text-xs uppercase font-bold text-slate-400 mb-3 block flex items-center">
                                    <Clock className="w-3 h-3 mr-1.5" /> Time Window (IST)
                                 </label>
                                 <div className="flex items-center gap-4">
                                    <div className="flex-1">
                                       <input 
                                         type="time" 
                                         value={start} 
                                         onChange={(e) => handleTimeChange(idx, e.target.value, end)}
                                         className="w-full bg-white border-2 border-slate-200 rounded-xl text-lg font-bold text-slate-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 py-2 px-3 text-center transition-all"
                                       />
                                       <div className="text-center text-[10px] font-bold text-slate-400 mt-1 uppercase">Start Time</div>
                                    </div>
                                    <div className="text-slate-300 font-black text-xl">→</div>
                                    <div className="flex-1">
                                       <input 
                                         type="time" 
                                         value={end} 
                                         onChange={(e) => handleTimeChange(idx, start, e.target.value)}
                                         className="w-full bg-white border-2 border-slate-200 rounded-xl text-lg font-bold text-slate-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 py-2 px-3 text-center transition-all"
                                       />
                                       <div className="text-center text-[10px] font-bold text-slate-400 mt-1 uppercase">End Time</div>
                                    </div>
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

      <TeamMemberModal 
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onSave={handleSaveTeamMember}
        initialMember={editingTeamMember ? editingTeamMember.member : null}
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