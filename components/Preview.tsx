import React from 'react';
import { IGData, Person, LinkItem, OfficeHour } from '../types';
import { ExternalLink, Linkedin, Calendar, Users, Briefcase, BookOpen, Presentation, Info } from 'lucide-react';

interface PreviewProps {
  data: IGData;
}

const Preview: React.FC<PreviewProps> = ({ data }) => {
  return (
    <div className="h-full bg-white overflow-y-auto rounded-lg shadow-sm border border-slate-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-48 relative">
        <div className="absolute -bottom-10 left-8">
          <div className="h-24 w-24 bg-white rounded-xl shadow-lg flex items-center justify-center p-2">
            <div className="h-full w-full bg-slate-100 rounded-lg flex items-center justify-center text-3xl font-bold text-indigo-600">
              {data.name.charAt(0)}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-14 px-8 pb-12 space-y-12">
        {/* Header Info */}
        <section>
          <h1 className="text-3xl font-bold text-slate-900">{data.name} Interest Group</h1>
          <p className="mt-2 text-lg text-slate-600 leading-relaxed">{data.description}</p>
        </section>

        {/* About: Mission & Vision */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
            <h3 className="flex items-center text-lg font-semibold text-slate-900 mb-3">
              <Info className="w-5 h-5 mr-2 text-indigo-500" /> Mission
            </h3>
            <p className="text-slate-600">{data.mission}</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
            <h3 className="flex items-center text-lg font-semibold text-slate-900 mb-3">
              <Users className="w-5 h-5 mr-2 text-indigo-500" /> Vision
            </h3>
            <p className="text-slate-600">{data.vision}</p>
          </div>
        </section>

        {/* Layout Split */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Left Column (Main Content) */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Prerequisites */}
            <section>
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-slate-400" /> Prerequisites
              </h3>
              <ul className="list-disc list-inside space-y-2 text-slate-700 bg-white p-5 rounded-xl border border-slate-200">
                {data.prerequisites.length > 0 ? (
                  data.prerequisites.map((req, idx) => <li key={idx}>{req}</li>)
                ) : (
                  <li className="text-slate-400 italic">No prerequisites listed.</li>
                )}
              </ul>
            </section>

            {/* Top Blogs */}
            <section>
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-slate-400" /> Curated Resources
              </h3>
              <div className="space-y-3">
                {data.blogs.map((blog) => (
                  <a 
                    key={blog.id} 
                    href={blog.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block group p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {blog.title}
                        </h4>
                        <p className="text-sm text-slate-500 mt-1">{blog.description}</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                    </div>
                  </a>
                ))}
              </div>
            </section>

            {/* Foundation Deck */}
            {data.foundationDeckUrl && (
              <section className="bg-indigo-50 rounded-xl p-6 border border-indigo-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-indigo-900 mb-1">New here?</h3>
                    <p className="text-indigo-700 text-sm">Check out our foundation deck to get started.</p>
                  </div>
                  <a 
                    href={data.foundationDeckUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm"
                  >
                    <Presentation className="w-4 h-4 mr-2" />
                    View Deck
                  </a>
                </div>
              </section>
            )}
          </div>

          {/* Right Column (Sidebar info) */}
          <div className="space-y-8">
            
            {/* Office Hours - Entertaining Update */}
            <section className="bg-gradient-to-br from-orange-100 to-amber-100 rounded-2xl p-6 border-2 border-orange-200 shadow-sm relative overflow-hidden group">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-300 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-500"></div>
              
              <h3 className="text-xl font-black text-orange-900 mb-6 flex items-center relative z-10">
                <div className="bg-white p-2 rounded-lg shadow-sm mr-3 transform -rotate-6">
                  <Calendar className="w-6 h-6 text-orange-500" />
                </div>
                Office Hours
              </h3>
              
              <div className="space-y-4 relative z-10">
                {data.officeHours.length === 0 ? (
                  <div className="text-center py-4 text-orange-400 italic font-medium">No office hours scheduled yet!</div>
                ) : (
                  data.officeHours.map((oh) => (
                    <div key={oh.id} className="bg-white p-4 rounded-xl border-b-4 border-orange-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
                      <div className="flex justify-between items-start">
                         <div>
                            <div className="uppercase tracking-black font-extrabold text-xs text-orange-400 mb-1">{oh.day}</div>
                            <div className="font-bold text-slate-800 text-lg">{oh.time}</div>
                         </div>
                         <div className="bg-orange-50 px-3 py-1 rounded-full text-xs font-bold text-orange-600 border border-orange-100">
                            Connect
                         </div>
                      </div>
                      <div className="mt-3 flex items-center pt-3 border-t border-slate-100">
                         <div className="w-6 h-6 rounded-full bg-gradient-to-r from-orange-400 to-red-400 flex items-center justify-center text-white text-[10px] font-bold mr-2">
                            {oh.mentorName.charAt(0) || '?'}
                         </div>
                         <span className="text-sm text-slate-600 font-medium">{oh.mentorName || 'TBD'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Careers */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center">
                <Briefcase className="w-5 h-5 mr-2 text-slate-400" /> Career Paths
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.careers.map((career, idx) => (
                  <span key={idx} className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium border border-slate-200">
                    {career}
                  </span>
                ))}
              </div>
            </section>

            {/* Team */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Team</h3>
              <div className="space-y-3">
                {data.team.map((member) => (
                  <div key={member.id} className="flex items-center space-x-3">
                    <img 
                      src={member.imageUrl || `https://ui-avatars.com/api/?name=${member.name}`} 
                      alt={member.name} 
                      className="w-10 h-10 rounded-full object-cover bg-slate-200"
                    />
                    <div>
                      <div className="text-sm font-medium text-slate-900">{member.name}</div>
                      <div className="text-xs text-slate-500">{member.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* People to Follow */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-4">People to Follow</h3>
              <div className="space-y-3">
                {data.peopleToFollow.map((person) => (
                  <div key={person.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                        {person.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">{person.name}</div>
                        <div className="text-xs text-slate-500">{person.role}</div>
                      </div>
                    </div>
                    {person.linkedInUrl && (
                      <a href={person.linkedInUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-[#0077b5]">
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Preview;