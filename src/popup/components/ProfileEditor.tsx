import React, { useState } from 'react';
import { UserProfile, CustomField } from '../../types/formbridge';
import { User, Briefcase, GraduationCap, Plus, Trash2, HelpCircle, Save } from 'lucide-react';

interface ProfileEditorProps {
  profile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ profile, onSaveProfile }) => {
  const [activeSection, setActiveSection] = useState<'personal' | 'professional' | 'education' | 'custom'>('personal');
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [hasChanges, setHasChanges] = useState<boolean>(false);

  const handleTextChange = (category: 'personal' | 'professional' | 'education', field: string, value: string) => {
    const updated = {
      ...formData,
      [category]: {
        ...formData[category],
        [field]: value,
      },
    };
    setFormData(updated);
    setHasChanges(true);
    onSaveProfile(updated);
  };

  const handleCustomFieldChange = (id: string, field: 'label' | 'value' | 'key', val: string) => {
    const updatedCustoms = formData.customFields.map((cf) => {
      if (cf.id === id) {
        return { ...cf, [field]: val };
      }
      return cf;
    });
    const updated = { ...formData, customFields: updatedCustoms };
    setFormData(updated);
    setHasChanges(true);
    onSaveProfile(updated);
  };

  const handleAddCustomField = () => {
    const newField: CustomField = {
      id: `custom-${Date.now()}`,
      label: 'New Q&A Field',
      key: `custom_${Date.now()}`,
      value: '',
      aliases: ['new field'],
    };
    const updated = {
      ...formData,
      customFields: [...formData.customFields, newField],
    };
    setFormData(updated);
    setHasChanges(true);
    onSaveProfile(updated);
  };

  const handleRemoveCustomField = (id: string) => {
    const updatedCustoms = formData.customFields.filter((cf) => cf.id !== id);
    const updated = { ...formData, customFields: updatedCustoms };
    setFormData(updated);
    setHasChanges(true);
    onSaveProfile(updated);
  };

  return (
    <div className="flex flex-col h-full bg-ink-900 text-ink-100">
      {/* Sub-navigation tabs */}
      <div className="flex border-b border-ink-800 bg-ink-950 px-2 py-1 gap-1">
        <button
          onClick={() => setActiveSection('personal')}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono rounded transition-colors ${
            activeSection === 'personal'
              ? 'bg-ink-800 text-dusty-400 font-medium border border-ink-700'
              : 'text-ink-400 hover:text-ink-200 hover:bg-ink-900'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Personal
        </button>

        <button
          onClick={() => setActiveSection('professional')}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono rounded transition-colors ${
            activeSection === 'professional'
              ? 'bg-ink-800 text-dusty-400 font-medium border border-ink-700'
              : 'text-ink-400 hover:text-ink-200 hover:bg-ink-900'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          Work
        </button>

        <button
          onClick={() => setActiveSection('education')}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono rounded transition-colors ${
            activeSection === 'education'
              ? 'bg-ink-800 text-dusty-400 font-medium border border-ink-700'
              : 'text-ink-400 hover:text-ink-200 hover:bg-ink-900'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Education
        </button>

        <button
          onClick={() => setActiveSection('custom')}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono rounded transition-colors ${
            activeSection === 'custom'
              ? 'bg-ink-800 text-dusty-400 font-medium border border-ink-700'
              : 'text-ink-400 hover:text-ink-200 hover:bg-ink-900'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Custom ({formData.customFields.length})
        </button>
      </div>

      {/* Profile Form Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {activeSection === 'personal' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">FIRST NAME</label>
                <input
                  type="text"
                  value={formData.personal.firstName}
                  onChange={(e) => handleTextChange('personal', 'firstName', e.target.value)}
                  className="w-full ink-input"
                  placeholder="First Name"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">LAST NAME</label>
                <input
                  type="text"
                  value={formData.personal.lastName}
                  onChange={(e) => handleTextChange('personal', 'lastName', e.target.value)}
                  className="w-full ink-input"
                  placeholder="Last Name"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">FULL NAME</label>
              <input
                type="text"
                value={formData.personal.fullName}
                onChange={(e) => handleTextChange('personal', 'fullName', e.target.value)}
                className="w-full ink-input"
                placeholder="Full Name"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">EMAIL ADDRESS</label>
              <input
                type="email"
                value={formData.personal.email}
                onChange={(e) => handleTextChange('personal', 'email', e.target.value)}
                className="w-full ink-input"
                placeholder="Email Address"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">PHONE NUMBER</label>
              <input
                type="text"
                value={formData.personal.phone}
                onChange={(e) => handleTextChange('personal', 'phone', e.target.value)}
                className="w-full ink-input"
                placeholder="Phone Number"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">STREET ADDRESS</label>
              <input
                type="text"
                value={formData.personal.address}
                onChange={(e) => handleTextChange('personal', 'address', e.target.value)}
                className="w-full ink-input"
                placeholder="Street Address"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">CITY</label>
                <input
                  type="text"
                  value={formData.personal.city}
                  onChange={(e) => handleTextChange('personal', 'city', e.target.value)}
                  className="w-full ink-input"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">STATE</label>
                <input
                  type="text"
                  value={formData.personal.state}
                  onChange={(e) => handleTextChange('personal', 'state', e.target.value)}
                  className="w-full ink-input"
                  placeholder="State"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">ZIP CODE</label>
                <input
                  type="text"
                  value={formData.personal.zipCode}
                  onChange={(e) => handleTextChange('personal', 'zipCode', e.target.value)}
                  className="w-full ink-input"
                  placeholder="Zip Code"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'professional' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">JOB TITLE / ROLE</label>
              <input
                type="text"
                value={formData.professional.currentTitle}
                onChange={(e) => handleTextChange('professional', 'currentTitle', e.target.value)}
                className="w-full ink-input"
                placeholder="Current Role"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">COMPANY / EMPLOYER</label>
              <input
                type="text"
                value={formData.professional.company}
                onChange={(e) => handleTextChange('professional', 'company', e.target.value)}
                className="w-full ink-input"
                placeholder="Company Name"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">LINKEDIN URL</label>
              <input
                type="url"
                value={formData.professional.linkedIn}
                onChange={(e) => handleTextChange('professional', 'linkedIn', e.target.value)}
                className="w-full ink-input"
                placeholder="LinkedIn Profile URL"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">GITHUB URL</label>
              <input
                type="url"
                value={formData.professional.github}
                onChange={(e) => handleTextChange('professional', 'github', e.target.value)}
                className="w-full ink-input"
                placeholder="GitHub Profile URL"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">PORTFOLIO / WEBSITE</label>
              <input
                type="url"
                value={formData.professional.portfolio}
                onChange={(e) => handleTextChange('professional', 'portfolio', e.target.value)}
                className="w-full ink-input"
                placeholder="Portfolio URL"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">YEARS OF EXPERIENCE</label>
              <input
                type="text"
                value={formData.professional.yearsOfExperience}
                onChange={(e) => handleTextChange('professional', 'yearsOfExperience', e.target.value)}
                className="w-full ink-input"
                placeholder="e.g. 5"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">BIO / SUMMARY</label>
              <textarea
                value={formData.professional.bio}
                onChange={(e) => handleTextChange('professional', 'bio', e.target.value)}
                rows={3}
                className="w-full ink-input resize-none"
                placeholder="Brief professional summary"
              />
            </div>
          </div>
        )}

        {activeSection === 'education' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">DEGREE</label>
              <input
                type="text"
                value={formData.education.degree}
                onChange={(e) => handleTextChange('education', 'degree', e.target.value)}
                className="w-full ink-input"
                placeholder="Bachelor of Science"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-ink-400 mb-1">UNIVERSITY / COLLEGE</label>
              <input
                type="text"
                value={formData.education.university}
                onChange={(e) => handleTextChange('education', 'university', e.target.value)}
                className="w-full ink-input"
                placeholder="University Name"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">MAJOR / FIELD</label>
                <input
                  type="text"
                  value={formData.education.major}
                  onChange={(e) => handleTextChange('education', 'major', e.target.value)}
                  className="w-full ink-input"
                  placeholder="Computer Science"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-ink-400 mb-1">GRAD YEAR</label>
                <input
                  type="text"
                  value={formData.education.graduationYear}
                  onChange={(e) => handleTextChange('education', 'graduationYear', e.target.value)}
                  className="w-full ink-input"
                  placeholder="2022"
                />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'custom' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-ink-400">Custom Q&A Pairs</span>
              <button
                onClick={handleAddCustomField}
                className="flex items-center gap-1 text-[11px] font-mono text-dusty-400 hover:text-dusty-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Field
              </button>
            </div>

            {formData.customFields.length === 0 ? (
              <div className="p-4 border border-dashed border-ink-800 rounded text-center text-ink-500 font-mono text-xs">
                No custom Q&A fields added yet.
              </div>
            ) : (
              formData.customFields.map((cf) => (
                <div key={cf.id} className="p-3 bg-ink-850 border border-ink-750 rounded space-y-2 relative">
                  <button
                    onClick={() => handleRemoveCustomField(cf.id)}
                    className="absolute top-2.5 right-2.5 text-ink-500 hover:text-dusty-400 transition-colors"
                    title="Remove field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div>
                    <label className="block text-[9px] font-mono text-ink-500 mb-0.5">QUESTION / FIELD LABEL</label>
                    <input
                      type="text"
                      value={cf.label}
                      onChange={(e) => handleCustomFieldChange(cf.id, 'label', e.target.value)}
                      className="w-full ink-input text-xs"
                      placeholder="e.g. Why do you want to join?"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono text-ink-500 mb-0.5">ANSWER / VALUE TO FILL</label>
                    <textarea
                      value={cf.value}
                      onChange={(e) => handleCustomFieldChange(cf.id, 'value', e.target.value)}
                      rows={2}
                      className="w-full ink-input resize-none text-xs"
                      placeholder="Your boilerplate response..."
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
