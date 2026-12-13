import mongoose from 'mongoose';

const ResultSchema = new mongoose.Schema(
  {
    readingDate: { type: String, default: '' },
    readingTime: { type: String, default: '' },
    isPositive: { type: Boolean, default: false },
    mode: { type: String, default: 'colonies' },
    coloniesD1: { type: mongoose.Schema.Types.Mixed, default: '' },
    coloniesD1b: { type: mongoose.Schema.Types.Mixed, default: '' },
    coloniesD2: { type: mongoose.Schema.Types.Mixed, default: '' },
    coloniesD2b: { type: mongoose.Schema.Types.Mixed, default: '' },
    volume: { type: Number, default: 1 },
    dilution: { type: Number, default: 0.1 },
    directUfc: { type: mongoose.Schema.Types.Mixed, default: '' },
    ufc: { type: Number, default: null },
    totalColonies: { type: Number, default: null },
    dilutionLabel: { type: String, default: '—' },
    formulaUsed: { type: String, default: '' },
    readingNotes: { type: String, default: '' },
    savedAt: { type: String, default: '' },
  },
  { _id: false }
);

const AnalysisSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    germCode: { type: String, required: true, trim: true },
    medium: { type: String, default: '', trim: true },
    temperature: { type: Number, default: 37 },
    incubationDate: { type: String, default: '' },
    incubationTime: { type: String, default: '' },
    operatorNotes: { type: String, default: '' },
    result: { type: ResultSchema, default: null },
  },
  { _id: false }
);

const SampleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    code: { type: String, required: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    commune: { type: String, required: true, trim: true, index: true },
    neighborhood: { type: String, default: '', trim: true },
    purchaseDate: { type: String, default: '' },
    analysisDate: { type: String, default: '' },
    notes: { type: String, default: '' },
    createdAt: { type: String, default: () => new Date().toISOString(), index: true },
    analyses: { type: [AnalysisSchema], default: [] },
  },
  { versionKey: false }
);

const GermSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    label: { type: String, required: true },
    shortLabel: { type: String, required: true },
    type: { type: String, enum: ['quantitative', 'pathogen'], required: true },
    defaultMedium: { type: String, default: '' },
    defaultTemp: { type: Number, default: 37 },
    defaultIncubationHours: { type: Number, default: 24 },
    normReference: { type: String, default: '' },
    unit: { type: String, default: 'UFC/g' },
    thresholdM: { type: Number, default: 0, min: 0 },
    colonyRangeMin: { type: Number, default: null },
    colonyRangeMax: { type: Number, default: null },
    objective: { type: String, default: '' },
  },
  { _id: false }
);

const SettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    germs: { type: [GermSchema], default: [] },
    updatedAt: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);

export const Sample = mongoose.models.Sample || mongoose.model('Sample', SampleSchema);
export const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
