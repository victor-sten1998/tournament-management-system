import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ChevronRight, ChevronLeft, Upload } from 'lucide-react';

const TournamentWizard = ({ onClose, onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    sport: '',
    format: 'League',
    venue: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    rules: '',
    entryFee: 0,
    prizePool: 0,
    maxTeams: 8,
  });
  const [file, setFile] = useState(null);

  const handleNext = () => setStep((s) => Math.min(s + 1, 4));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    onComplete(formData, file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="glass-card w-full max-w-2xl border-t-4 border-t-neon-blue rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">Tournament creation</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X /></button>
        </div>

        {/* Stepper Indicator */}
        <div className="flex bg-gray-900/30 p-4">
           {['Basic Info', 'Format & Rules', 'Dates & Fees', 'Media'].map((label, i) => (
             <div key={label} className={`flex-1 text-center text-sm font-bold uppercase transition-colors ${step === i+1 ? 'text-neon-blue' : 'text-gray-600'}`}>
               <div className={`h-1 w-full mt-2 rounded ${step >= i+1 ? 'bg-neon-blue shadow-[0_0_10px_#00f3ff]' : 'bg-gray-800'}`}></div>
               <span className="mt-2 block">{label}</span>
             </div>
           ))}
        </div>

        <div className="p-6 min-h-[300px]">
          {step === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <label className="block text-gray-400 text-sm mb-1 uppercase">Tournament Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-1 uppercase">Sport</label>
                  <input type="text" name="sport" value={formData.sport} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1 uppercase">Venue/Server</label>
                  <input type="text" name="venue" value={formData.venue} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <label className="block text-gray-400 text-sm mb-1 uppercase">Format</label>
                <select name="format" value={formData.format} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition">
                  <option>League</option>
                  <option>Knockout</option>
                  <option>Round Robin</option>
                  <option>Group Stage + Knockout</option>
                  <option>Double Elimination</option>
                </select>
              </div>
              <div>
                 <label className="block text-gray-400 text-sm mb-1 uppercase">Max Teams</label>
                 <input type="number" name="maxTeams" value={formData.maxTeams} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition" />
              </div>
              <div>
                 <label className="block text-gray-400 text-sm mb-1 uppercase">Rules Summary</label>
                 <textarea name="rules" rows="3" value={formData.rules} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition"></textarea>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-1 uppercase">Start Date</label>
                  <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white [color-scheme:dark] focus:border-neon-blue outline-none transition" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1 uppercase">End Date</label>
                  <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white [color-scheme:dark] focus:border-neon-blue outline-none transition" />
                </div>
              </div>
              <div>
                 <label className="block text-gray-400 text-sm mb-1 uppercase">Registration Deadline</label>
                 <input type="date" name="registrationDeadline" value={formData.registrationDeadline} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white [color-scheme:dark] focus:border-neon-blue outline-none transition" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-gray-400 text-sm mb-1 uppercase">Entry Fee ($)</label>
                   <input type="number" name="entryFee" value={formData.entryFee} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition" />
                 </div>
                 <div>
                   <label className="block text-gray-400 text-sm mb-1 uppercase">Prize Pool ($)</label>
                   <input type="number" name="prizePool" value={formData.prizePool} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white focus:border-neon-blue outline-none transition" />
                 </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-fadeIn text-center">
              <div>
                <label className="block text-gray-400 text-sm mb-1 uppercase">Tournament Banner (Optional)</label>
                <div className="border-2 border-dashed border-gray-700 p-8 rounded-lg flex flex-col items-center justify-center hover:bg-gray-800/50 transition cursor-pointer relative">
                   <Upload className="w-10 h-10 text-gray-500 mb-2" />
                   <p className="text-gray-400">{file ? file.name : "Click to select or drag logo"}</p>
                   <input type="file" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*"/>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-800 flex justify-between bg-gray-900/50">
           <button onClick={handlePrev} disabled={step === 1} className="flex items-center gap-2 px-4 py-2 rounded text-gray-400 hover:text-white disabled:opacity-30 transition">
             <ChevronLeft size={16} /> BACK
           </button>
           {step < 4 ? (
             <button onClick={handleNext} className="flex items-center gap-2 px-4 py-2 bg-neon-blue text-black font-bold uppercase rounded hover:shadow-[0_0_15px_#00f3ff] transition">
               NEXT <ChevronRight size={16} />
             </button>
           ) : (
             <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-2 bg-neon-pink text-white font-bold uppercase rounded hover:shadow-[0_0_15px_#ff0055] transition">
               <Check size={16} /> DEPLOY
             </button>
           )}
        </div>

      </motion.div>
    </div>
  );
};

export default TournamentWizard;
