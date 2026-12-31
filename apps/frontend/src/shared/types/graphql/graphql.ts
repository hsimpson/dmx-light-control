/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type AddMidiMappingEntryInput = {
  /** MIDI channel (0-15) */
  channel: number;
  /** Kind of hardware control */
  controlType: MidiControlType;
  /** LED feedback; omit when the control has no LED */
  feedback?: MidiFeedbackInput | null | undefined;
  /** LED kind; picks the palette the editors offer */
  ledType?: MidiLedType | null | undefined;
  /** MIDI message kind the control sends */
  messageType: MidiMessageType;
  /** The public ID of the mapping */
  midiMappingPublicId: string;
  /** The name of the hardware control, unique within the mapping */
  name: string;
  /** Note or controller number (0-127) */
  number: number;
};

export type AddProject3dObjectInput = {
  /** Unique name within the project. Defaults to "{type} {n}". */
  name?: string | null | undefined;
  /** The public ID of the project */
  projectPublicId: string;
  /** The public ID of the scene object type */
  sceneObjectTypePublicId: string;
  /** Width in meters for scalable objects */
  sizeX?: number | null | undefined;
  /** Height in meters for scalable objects */
  sizeY?: number | null | undefined;
  /** Length in meters for scalable objects */
  sizeZ?: number | null | undefined;
  /** Column-major 4×4 transform (16 values). Defaults to sitting on the floor. */
  transform?: Array<number> | null | undefined;
};

export type AddProjectFixtureInput = {
  /** The public ID of the channel mode */
  channelModePublicId: string;
  /** The public ID of the catalog fixture */
  fixturePublicId: string;
  /** The public ID of the project */
  projectPublicId: string;
  /** The DMX start address (1–512) */
  startAddress: number;
};

export type AddProjectFunctionInput = {
  /** Unique name within the project */
  name: string;
  /** The public ID of the project */
  projectPublicId: string;
  /** RGB matrix properties, required when type is RgbMatrix */
  rgbMatrix?: RgbMatrixPropertiesInput | null | undefined;
  /** Sequence properties, required when type is Sequence */
  sequence?: SequencePropertiesInput | null | undefined;
  /** The function type */
  type: ProjectFunctionType;
};

export type AddShowInput = {
  /** Unique name within the project */
  name: string;
  /** The public ID of the project */
  projectPublicId: string;
};

/** Whether alternate blocks count from the first cell or mirror from the middle */
export const enum AlternateAlign {
  Center = 'Center',
  Start = 'Start',
}

/** Whether alternate blocks run along columns, rows or both */
export const enum AlternateOrientation {
  Checker = 'Checker',
  Horizontal = 'Horizontal',
  Vertical = 'Vertical',
}

export type AlternateSettingsInput = {
  /** Count blocks from the first cell or mirror them from the middle */
  align: AlternateAlign;
  /** Cells per block, 1 to 32 */
  blockSize: number;
  /** Cells the blocks are shifted by, 0 to 31 */
  offset: number;
  /** Whether blocks run along columns, rows or both */
  orientation: AlternateOrientation;
};

export type CreateFixtureInput = {
  /** Beam angle in degrees (full opening angle) */
  beamAngle?: number | null | undefined;
  /** Channel definitions to create with the fixture */
  channelDefinitions?: Array<UpdateFixtureChannelDefinitionInput> | null | undefined;
  /** Channel modes to create with the fixture */
  channelModes?: Array<UpdateFixtureChannelModeInput> | null | undefined;
  /** Fixture height in meters */
  height?: number | null | undefined;
  /** Fixture length in meters */
  length?: number | null | undefined;
  /** The name of the fixture */
  name: string;
  /** The vendor of the fixture (existing publicId or new name) */
  vendor: UpdateFixtureVendorInput;
  /** Fixture weight in kilograms */
  weight?: number | null | undefined;
  /** Fixture width in meters */
  width?: number | null | undefined;
};

/** The preset of a fixture channel assignment */
export const enum FixtureChannelPreset {
  ColorMacro = 'ColorMacro',
  Custom = 'Custom',
  IntensityAmber = 'IntensityAmber',
  IntensityBlue = 'IntensityBlue',
  IntensityDimmer = 'IntensityDimmer',
  IntensityGreen = 'IntensityGreen',
  IntensityMasterDimmer = 'IntensityMasterDimmer',
  IntensityRed = 'IntensityRed',
  IntensityUv = 'IntensityUV',
  IntensityWhite = 'IntensityWhite',
  ShutterStrobeFastSlow = 'ShutterStrobeFastSlow',
  ShutterStrobeSlowFast = 'ShutterStrobeSlowFast',
}

/** Axis a gradient runs along, or outwards from the centre when radial */
export const enum GradientOrientation {
  Horizontal = 'Horizontal',
  Radial = 'Radial',
  Vertical = 'Vertical',
}

/** Fixed colour stops a gradient blends through */
export const enum GradientPreset {
  Abstract = 'Abstract',
  Ocean = 'Ocean',
  Rainbow = 'Rainbow',
  Sunset = 'Sunset',
}

export type GradientSettingsInput = {
  /** Axis the gradient runs along, or radial from the centre */
  orientation: GradientOrientation;
  /** Colour stops the gradient blends through */
  preset: GradientPreset;
  /** Blends between two neighbouring stops, 1 to 40 */
  size: number;
};

export type ImportFixtureAssignmentInput = {
  /** The name of the assigned channel definition when publicId is omitted */
  channelDefinitionName?: string | null | undefined;
  /** The public ID of the assigned channel definition in this fixture */
  channelDefinitionPublicId?: string | null | undefined;
  /** The 1-based DMX channel number of the assignment */
  channelNumber: number;
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** The public ID of the channel assignment */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportFixtureDefinitionInput = {
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** The name of the channel definition */
  name: string;
  /** The order of the channel definition */
  order: number;
  /** The preset of the channel definition */
  preset: FixtureChannelPreset;
  /** The public ID of the channel definition */
  publicId?: string | null | undefined;
  /** The channel ranges of the channel definition */
  ranges: Array<ImportFixtureRangeInput>;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportFixtureInput = {
  /** Beam angle in degrees (full opening angle) */
  beamAngle?: number | null | undefined;
  /** The channel definitions of the fixture */
  channelDefinitions: Array<ImportFixtureDefinitionInput>;
  /** The channel modes of the fixture */
  channelModes: Array<ImportFixtureModeInput>;
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** Fixture height in meters */
  height?: number | null | undefined;
  /** Fixture length in meters */
  length?: number | null | undefined;
  /** 3D model path relative to the API origin */
  model3dPath?: string | null | undefined;
  /** The name of the fixture */
  name: string;
  /** 2D plot symbol path relative to the API origin */
  picture2dPath?: string | null | undefined;
  /** Product photo path relative to the API origin */
  picturePath?: string | null | undefined;
  /** The public ID of the fixture */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
  /** The vendor of the fixture */
  vendor: ImportFixtureVendorInput;
  /** Fixture weight in kilograms */
  weight?: number | null | undefined;
  /** Fixture width in meters */
  width?: number | null | undefined;
};

export type ImportFixtureModeInput = {
  /** The channel assignments of the channel mode */
  assignments: Array<ImportFixtureAssignmentInput>;
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** The name of the channel mode */
  name: string;
  /** The order of the channel mode */
  order: number;
  /** The public ID of the channel mode */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportFixtureRangeInput = {
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** The description of the channel range */
  description: string;
  /** The DMX end value of the channel range */
  dmxEnd: number;
  /** The DMX start value of the channel range */
  dmxStart: number;
  /** The public ID of the channel range */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportFixtureVendorInput = {
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** The name of the vendor */
  name: string;
  /** The public ID of the vendor */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportFixturesInput = {
  /** The fixtures to import */
  fixtures: Array<ImportFixtureInput>;
  /** The fixture export document schema version */
  schemaVersion: number;
  /** Fixture vendors to upsert, including those without fixtures */
  vendors?: Array<ImportFixtureVendorInput> | null | undefined;
};

export type ImportMidiMappingEntryInput = {
  /** MIDI channel (0-15) */
  channel: number;
  /** Kind of hardware control */
  controlType: MidiControlType;
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** LED feedback; omit when the control has no LED */
  feedback?: MidiFeedbackInput | null | undefined;
  /** LED kind; picks the palette the editors offer */
  ledType?: MidiLedType | null | undefined;
  /** MIDI message kind the control sends */
  messageType: MidiMessageType;
  /** The name of the hardware control, unique within the mapping */
  name: string;
  /** Note or controller number (0-127) */
  number: number;
  /** Kept so virtual console bindings survive the import */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportMidiMappingInput = {
  /** The date and time when the entity was created */
  createdAt?: Date | null | undefined;
  /** Replaces all entries of the mapping */
  entries: Array<ImportMidiMappingEntryInput>;
  /** Named LED choices; omit to keep the stored ones */
  ledPalettes?: MidiLedPalettesInput | null | undefined;
  /** The unique name of the mapping */
  name: string;
  /** Upsert key, together with the name */
  publicId?: string | null | undefined;
  /** The date and time when the entity was last updated */
  updatedAt?: Date | null | undefined;
};

export type ImportMidiMappingsInput = {
  /** The mappings to upsert by publicId or name */
  mappings: Array<ImportMidiMappingInput>;
  /** The MIDI mapping export document schema version */
  schemaVersion: number;
};

export type IoDeviceInput = {
  /** Captured channels of a sound input: 1 (mono) or 2 (stereo) */
  audioChannels?: number | null | undefined;
  /** User-chosen name of this device in the project */
  customName?: string | null | undefined;
  /** Device kind (DMX serial output, MIDI controller, sound input or audio output) */
  kind: IoDeviceKind;
  /** USB manufacturer name */
  manufacturer?: string | null | undefined;
  /** Public ID of the MIDI mapping assigned to this MIDI device in the project */
  midiMappingPublicId?: string | null | undefined;
  /** USB product name */
  name: string;
  /** USB product id (4 lowercase hex digits) */
  productId?: string | null | undefined;
  /** USB serial number */
  serial?: string | null | undefined;
  /** OS-specific USB port location; only used to tell identical devices apart */
  usbLocation?: string | null | undefined;
  /** USB vendor id (4 lowercase hex digits) */
  vendorId?: string | null | undefined;
};

/** Kind of input/output device */
export const enum IoDeviceKind {
  AudioOutput = 'AudioOutput',
  DmxSerial = 'DmxSerial',
  Midi = 'Midi',
  SoundInput = 'SoundInput',
}

/** Connection state of a configured input/output device */
export const enum IoDeviceStatus {
  Ambiguous = 'Ambiguous',
  Connected = 'Connected',
  Missing = 'Missing',
}

export type MidiAnimationColorInput = {
  /** LED behavior: Note-On channel (0-15) */
  behavior: number;
  /** LED color: Note-On velocity (0-127) */
  color: number;
  /** Single character that stands for this LED look in the frames */
  key: string;
};

export type MidiAnimationControllerInput = {
  /** Custom name of the project MIDI device that plays this part of the canvas */
  name: string;
  /** Note numbers of the pads, rows top to bottom; null is a gap */
  pads: Array<Array<number | null | undefined> | null | undefined>;
  /** Canvas column of the controller top-left pad */
  x: number;
  /** Canvas row of the controller top-left pad */
  y: number;
};

export type MidiAnimationInput = {
  /** LED looks the frames refer to by key */
  colors: Array<MidiAnimationColorInput>;
  /** Controllers and their place on the canvas */
  controllers: Array<MidiAnimationControllerInput>;
  /** Duration of each frame in milliseconds */
  frameMs: number;
  /** Frames of the whole canvas: one string per row, one character per pad, "." is off */
  frames: Array<Array<string>>;
  /** Unique name of the animation in the project */
  name: string;
};

/** Kind of hardware control a MIDI mapping entry represents */
export const enum MidiControlType {
  Button = 'Button',
  Knob = 'Knob',
  Slider = 'Slider',
}

export type MidiFeedbackInput = {
  /** LED state while the bound function runs but was started elsewhere; falls back to on */
  monitor?: MidiLedStateInput | null | undefined;
  /** LED state while the bound control is off */
  off: MidiLedStateInput;
  /** LED state while the bound control is on */
  on: MidiLedStateInput;
};

export type MidiLedBehaviorOptionInput = {
  /** Unused for behaviors */
  hex?: string | null | undefined;
  /** Display name, e.g. "Blink 1/8" */
  name: string;
  /** Note-On channel (0-15) */
  value: number;
};

export type MidiLedColorOptionInput = {
  /** Swatch color #RRGGBB */
  hex?: string | null | undefined;
  /** Display name, e.g. "Red" */
  name: string;
  /** Velocity (0-127) */
  value: number;
};

export type MidiLedPaletteInput = {
  /** Named LED behaviors (max 16) */
  behaviors: Array<MidiLedBehaviorOptionInput>;
  /** Named LED colors (max 128) */
  colors: Array<MidiLedColorOptionInput>;
};

export type MidiLedPalettesInput = {
  /** Choices for RGB LEDs */
  rgb?: MidiLedPaletteInput | null | undefined;
  /** Choices for single-color LEDs */
  single?: MidiLedPaletteInput | null | undefined;
};

export type MidiLedStateInput = {
  /** LED behavior, sent as the Note-On MIDI channel (0-15) */
  behavior: number;
  /** LED color, sent as the Note-On velocity (0-127) */
  color: number;
};

/** LED kind of a hardware control: RGB (behaviors + color palette) or a single-color LED */
export const enum MidiLedType {
  Rgb = 'Rgb',
  Single = 'Single',
}

/** MIDI message kind the hardware control sends */
export const enum MidiMessageType {
  ControlChange = 'ControlChange',
  Note = 'Note',
}

/** The 3D environment used by a project */
export const enum ProjectEnvironmentType {
  Room = 'Room',
  SimpleGround = 'SimpleGround',
}

/** Kind of project function */
export const enum ProjectFunctionType {
  RgbMatrix = 'RgbMatrix',
  Sequence = 'Sequence',
}

export type RgbMatrixLookInput = {
  /** Settings of the alternate pattern */
  alternate: AlternateSettingsInput;
  /** Two #rrggbb colours used by the alternate pattern */
  colors: Array<string>;
  /** Settings of the gradient pattern */
  gradient: GradientSettingsInput;
  /** Grid rows, 1 to 32; width times height is at most 512 */
  height: number;
  /** Pattern the matrix plays */
  pattern: RgbMatrixPatternKind;
  /** Grid columns, 1 to 32 */
  width: number;
};

/** Colour pattern an RGB matrix plays */
export const enum RgbMatrixPatternKind {
  Alternate = 'Alternate',
  Gradient = 'Gradient',
}

export type RgbMatrixPropertiesInput = {
  /** Settings of the alternate pattern */
  alternate: AlternateSettingsInput;
  /** Row-major cells, width times height long: a project fixture public ID, or null for an empty cell */
  cells: Array<string | null | undefined>;
  /** Two #rrggbb colours used by the alternate pattern */
  colors: Array<string>;
  /** Direction the matrix walks its steps */
  direction: SequenceDirection;
  /** Crossfade from the previous step's colours, in milliseconds */
  fadeIn: number;
  /** Settings of the gradient pattern */
  gradient: GradientSettingsInput;
  /** Grid rows, 1 to 32; width times height is at most 512 */
  height: number;
  /** Hold time of every step in milliseconds */
  hold: number;
  /** Pattern the matrix plays */
  pattern: RgbMatrixPatternKind;
  /** How the matrix repeats */
  runOrder: SequenceRunOrder;
  /** Fade-out in milliseconds when the function stops. Omit or 0 to stop at once. */
  stopFadeOut?: number | null | undefined;
  /** Grid columns, 1 to 32 */
  width: number;
};

/** How a scene object type is rendered in the 3D view */
export const enum SceneObjectGeometryKind {
  Box = 'Box',
  Gltf = 'Gltf',
}

/** Order in which a sequence walks its steps */
export const enum SequenceDirection {
  Backward = 'Backward',
  Forward = 'Forward',
}

export type SequencePropertiesInput = {
  /** Direction the sequence walks its steps */
  direction: SequenceDirection;
  /** Public IDs of the project fixtures edited by this sequence. Omit to leave unset. */
  fixturePublicIds?: Array<string> | null | undefined;
  /** How the sequence repeats */
  runOrder: SequenceRunOrder;
  /** Steps in order */
  steps: Array<SequenceStepInput>;
  /** Fade-out in milliseconds when the function stops: intensity channels fade to 0, the others hold. Omit or 0 to stop at once. */
  stopFadeOut?: number | null | undefined;
};

/** How a sequence repeats after its last step */
export const enum SequenceRunOrder {
  Loop = 'Loop',
  PingPong = 'PingPong',
  SingleShot = 'SingleShot',
}

export type SequenceStepDmxValueInput = {
  /** DMX channel from 1 to 512 */
  channel: number;
  /** DMX value from 0 to 255 */
  value: number;
};

export type SequenceStepInput = {
  /** Sparse DMX values for this step */
  dmxValues: Array<SequenceStepDmxValueInput>;
  /** Fade-in time in milliseconds */
  fadeIn: number;
  /** Fade-out time in milliseconds. 0 skips the fade-out. */
  fadeOut: number;
  /** Hold time in milliseconds */
  hold: number;
};

export type ShowAudioClipPositionInput = {
  /** The public ID of an audio clip of this show */
  publicId: string;
  /** New start on the show timeline in milliseconds */
  startMs: number;
};

export type ShowCueInput = {
  /** Client-generated id of the cue, unique within the show */
  id: string;
  /** Position on the show timeline in milliseconds */
  ms: number;
  /** Display name of the cue */
  name: string;
};

export type ShowLightClipInput = {
  /** Length of the clip in milliseconds */
  durationMs: number;
  /** True steps the function on every beat of the show instead of letting it run free */
  followBeat: boolean;
  /** The project function this clip plays */
  functionPublicId: string;
  /** Client-generated id of the clip, unique within the show */
  id: string;
  /** Start on the show timeline in milliseconds */
  startMs: number;
};

export type ShowLightTrackInput = {
  /** Function clips on this track; they may overlap */
  clips: Array<ShowLightClipInput>;
  /** Client-generated id of the track, unique within the show */
  id: string;
  /** Display name of the track */
  name: string;
};

export type UpdateFixtureChannelAssignmentInput = {
  /** The public ID of the channel definition to assign */
  channelDefinitionPublicId: string;
};

export type UpdateFixtureChannelDefinitionInput = {
  /** The new name of the channel definition */
  name: string;
  /** The new order of the channel definition; omit to leave the order unchanged */
  order?: number | null | undefined;
  /** The new preset of the channel definition */
  preset?: FixtureChannelPreset | null | undefined;
  /** The public ID of the channel definition. Omit to create a new channel definition. */
  publicId?: string | null | undefined;
  /** Replace the channel ranges of the definition when provided; omit to leave ranges unchanged */
  ranges?: Array<UpdateFixtureChannelRangeInput> | null | undefined;
};

export type UpdateFixtureChannelModeInput = {
  /** The channel assignments of the channel mode, in channel-number order */
  assignments: Array<UpdateFixtureChannelAssignmentInput>;
  /** The name of the channel mode */
  name: string;
  /** The public ID of an existing channel mode; omit to create */
  publicId?: string | null | undefined;
};

export type UpdateFixtureChannelRangeInput = {
  /** The description of the range */
  description: string;
  /** The DMX end channel of the range */
  dmxEnd: number;
  /** The DMX start channel of the range */
  dmxStart: number;
  /** The public ID of the channel range. Omit to create a new range. */
  publicId?: string | null | undefined;
};

export type UpdateFixtureInput = {
  /** Beam angle in degrees (full opening angle) */
  beamAngle?: number | null | undefined;
  /** Rename fixture channel definitions when provided; omit to leave definition names unchanged */
  channelDefinitions?: Array<UpdateFixtureChannelDefinitionInput> | null | undefined;
  /** Replace the fixture channel modes when provided; omit to leave modes unchanged */
  channelModes?: Array<UpdateFixtureChannelModeInput> | null | undefined;
  /** Fixture height in meters */
  height?: number | null | undefined;
  /** Fixture length in meters */
  length?: number | null | undefined;
  /** The name of the fixture */
  name?: string | null | undefined;
  /** The public ID of the fixture */
  publicId: string;
  /** The vendor of the fixture */
  vendor?: UpdateFixtureVendorInput | null | undefined;
  /** Fixture weight in kilograms */
  weight?: number | null | undefined;
  /** Fixture width in meters */
  width?: number | null | undefined;
};

export type UpdateFixtureVendorInput = {
  /** The name of the vendor */
  name?: string | null | undefined;
  /** The public ID of the vendor (used for updates) */
  publicId?: string | null | undefined;
};

export type UpdateMidiMappingEntryInput = {
  /** MIDI channel (0-15) */
  channel?: number | null | undefined;
  /** Kind of hardware control */
  controlType?: MidiControlType | null | undefined;
  /** LED feedback; omit to keep it, null to remove it */
  feedback?: MidiFeedbackInput | null | undefined;
  /** LED kind; omit to keep it, null to remove it */
  ledType?: MidiLedType | null | undefined;
  /** MIDI message kind the control sends */
  messageType?: MidiMessageType | null | undefined;
  /** The name of the hardware control, unique within the mapping */
  name?: string | null | undefined;
  /** Note or controller number (0-127) */
  number?: number | null | undefined;
  /** The public ID of the entry */
  publicId: string;
};

export type UpdateMidiMappingInput = {
  /** Named LED choices; omit to keep them */
  ledPalettes?: MidiLedPalettesInput | null | undefined;
  /** The unique name of the mapping */
  name: string;
  /** The public ID of the mapping */
  publicId: string;
};

export type UpdateProject3dObjectInput = {
  /** Unique name within the project. */
  name?: string | null | undefined;
  /** The public ID of the project 3D object instance */
  publicId: string;
  /** Width in meters for scalable objects */
  sizeX?: number | null | undefined;
  /** Height in meters for scalable objects */
  sizeY?: number | null | undefined;
  /** Length in meters for scalable objects */
  sizeZ?: number | null | undefined;
  /** Column-major 4×4 transform (16 values, translation and rotation only) */
  transform?: Array<number> | null | undefined;
};

export type UpdateProjectFixtureInput = {
  /** The public ID of the channel mode */
  channelModePublicId?: string | null | undefined;
  /** The public ID of the project fixture instance */
  publicId: string;
  /** The DMX start address (1–512) */
  startAddress?: number | null | undefined;
  /** Column-major 4×4 transform (16 values, translation and rotation only) */
  transform?: Array<number> | null | undefined;
};

export type UpdateProjectFunctionInput = {
  /** Unique name within the project */
  name?: string | null | undefined;
  /** The public ID of the function */
  publicId: string;
  /** Replacement RGB matrix properties for an RgbMatrix function. Replaces the whole matrix. */
  rgbMatrix?: RgbMatrixPropertiesInput | null | undefined;
  /** Replacement sequence properties. Replaces the whole sequence, including steps. */
  sequence?: SequencePropertiesInput | null | undefined;
};

export type UpdateProjectInput = {
  /** The 3D environment used by the project */
  environmentType?: ProjectEnvironmentType | null | undefined;
  /** The name of the project */
  name: string;
  /** The public ID of the project */
  publicId: string;
  /** Room height in meters */
  roomHeight?: number | null | undefined;
  /** Room length in meters */
  roomLength?: number | null | undefined;
  /** Room width in meters */
  roomWidth?: number | null | undefined;
};

export type UpdateProjectIoDevicesInput = {
  /** The complete list of input/output devices used by the project */
  ioDevices: Array<IoDeviceInput>;
  /** The public ID of the project */
  publicId: string;
};

export type UpdateProjectMidiAnimationsInput = {
  /** The complete list of LED animations of the project */
  midiAnimations: Array<MidiAnimationInput>;
  /** The public ID of the project */
  publicId: string;
};

export type UpdateProjectVirtualConsoleInput = {
  /** The public ID of the project */
  publicId: string;
  /** The virtual console document to persist */
  virtualConsole: VirtualConsoleInput;
};

export type UpdateShowInput = {
  /** New start positions of audio clips; clips not listed keep their position */
  audioClips?: Array<ShowAudioClipPositionInput> | null | undefined;
  /** Replacement cue points. Replaces every cue. */
  cues?: Array<ShowCueInput> | null | undefined;
  /** Replacement project functions that start when this show plays to its end or is stopped; omitted or null keeps the current ones */
  endFunctionPublicIds?: Array<string> | null | undefined;
  /** Replacement light tracks. Replaces every track and clip. */
  lightTracks?: Array<ShowLightTrackInput> | null | undefined;
  /** Unique name within the project */
  name?: string | null | undefined;
  /** The public ID of the show */
  publicId: string;
  /** Replacement project functions that start when this show starts and keep running below its clips and after it; omitted or null keeps the current ones */
  startFunctionPublicIds?: Array<string> | null | undefined;
  /** True stops every running function when this show starts; omitted or null keeps the current value */
  stopRunningFunctions?: boolean | null | undefined;
};

export type VirtualConsoleAudioBarInput = {
  /** Fixture channels this bar drives */
  channelBindings?: Array<VirtualConsoleChannelBindingInput> | null | undefined;
  /** Function name used to remap the binding on import */
  functionName?: string | null | undefined;
  /** Project function this bar starts and stops */
  functionPublicId?: string | null | undefined;
  /** Level in percent above which channels are full and a function starts */
  maxThreshold: number;
  /** Level in percent below which channels are 0 and a function stops */
  minThreshold: number;
  /** What this bar drives */
  mode: VirtualConsoleAudioBarMode;
};

/** What an audio triggers bar drives */
export const enum VirtualConsoleAudioBarMode {
  Channels = 'channels',
  Function = 'function',
  None = 'none',
}

export type VirtualConsoleBeatBarInput = {
  /** Function name used to remap the binding on import */
  functionName?: string | null | undefined;
  /** Project function stepped once per beat */
  functionPublicId?: string | null | undefined;
  /** Bass level in percent below which an onset does not count as a beat */
  minThreshold: number;
  /** Step timing that follows the beat. Null: each step keeps the sequence timing. */
  timing?: VirtualConsoleBeatTimingInput | null | undefined;
};

export type VirtualConsoleBeatTimingInput = {
  /** Fade in of each step in percent of the time between beats */
  fadeIn: number;
  /** Fade out of each step in percent of the time between beats */
  fadeOut: number;
  /** Hold of each step in percent of the time between beats */
  hold: number;
};

/** How a virtual console button reacts to a press: runs while held, latches, stops everything but its functions, or switches the blackout of the whole rig */
export const enum VirtualConsoleButtonMode {
  Blackout = 'blackout',
  Flash = 'flash',
  StopAll = 'stopAll',
  Toggle = 'toggle',
}

export type VirtualConsoleChannelBindingInput = {
  /** Public id of the channel assignment in the fixture mode */
  channelAssignmentPublicId: string;
  /** Catalog channel definition public id (export/import remapping hint) */
  channelDefinitionPublicId?: string | null | undefined;
  /** 1-based channel number within the fixture mode (export/import remapping hint) */
  channelNumber?: number | null | undefined;
  /** Public id of the patched project fixture */
  projectFixturePublicId: string;
};

export type VirtualConsoleControlInput = {
  /** Volume bar followed by one bar per band of an audio triggers control */
  audioBars?: Array<VirtualConsoleAudioBarInput> | null | undefined;
  /** Background color as hex */
  backgroundColor: string;
  /** Number of spectrum bands of an audio triggers control */
  bandCount?: number | null | undefined;
  /** Beat bar of an audio triggers control */
  beatBar?: VirtualConsoleBeatBarInput | null | undefined;
  /** Frame border color as hex */
  borderColor?: string | null | undefined;
  /** Frame border width in pixels */
  borderWidth?: number | null | undefined;
  /** Whether a button latches (toggle), runs only while held (flash), stops everything but its functions (stopAll) or switches the blackout of the whole rig (blackout) */
  buttonMode?: VirtualConsoleButtonMode | null | undefined;
  /** Fixture channels this slider or button controls */
  channelBindings?: Array<VirtualConsoleChannelBindingInput> | null | undefined;
  /** Nested controls when this is a frame */
  children?: Array<VirtualConsoleControlInput> | null | undefined;
  /** Fade time at the top of a global fade control in ms (1000, 2000, 5000, 10000 or 30000). Null: 5000. */
  fadeMaxMs?: number | null | undefined;
  /** Overrides the MIDI entry's default LED feedback */
  feedback?: MidiFeedbackInput | null | undefined;
  /** CSS font family */
  fontFamily?: string | null | undefined;
  /** Font size in pixels */
  fontSize?: number | null | undefined;
  /** CSS font weight */
  fontWeight?: number | null | undefined;
  /** Foreground color as hex */
  foregroundColor?: string | null | undefined;
  /** Project functions a button starts and stops together, or an audio triggers control starts when switched off */
  functionPublicIds?: Array<string> | null | undefined;
  /** Height in pixels */
  height: number;
  /** Stable id of this control */
  id: string;
  /** Display label */
  label: string;
  /** Inclusive lower DMX limit for a slider */
  lowerLimit?: number | null | undefined;
  /** What a master dimmer scales: the whole output or its own frame. Null: grandmaster. */
  masterMode?: VirtualConsoleMasterMode | null | undefined;
  /** Serials of the MIDI devices this control is bound to; empty means every device using the mapping */
  midiDeviceSerials?: Array<string> | null | undefined;
  /** MIDI mapping entry that drives this button or slider */
  midiEntryPublicId?: string | null | undefined;
  /** Slider orientation */
  orientation?: VirtualConsoleSliderOrientation | null | undefined;
  /** Whether a frame shows its header; null: shown */
  showHeader?: boolean | null | undefined;
  /** The show a show control plays */
  showPublicId?: string | null | undefined;
  /** Whether only one button of this frame can be on at a time */
  solo?: boolean | null | undefined;
  /** Whether switching an audio triggers control on stops every running function first */
  stopRunningFunctions?: boolean | null | undefined;
  /** Step timing of a global tap control, in percent of the time between taps. Null: sequence timing. */
  tapTiming?: VirtualConsoleBeatTimingInput | null | undefined;
  /** Control kind */
  type: VirtualConsoleControlType;
  /** Inclusive upper DMX limit for a slider or button */
  upperLimit?: number | null | undefined;
  /** Slider value interpretation */
  valueType?: VirtualConsoleSliderValueType | null | undefined;
  /** Width in pixels */
  width: number;
  /** X position relative to the parent */
  x: number;
  /** Y position relative to the parent */
  y: number;
};

/** Kind of virtual console control */
export const enum VirtualConsoleControlType {
  AudioTriggers = 'audioTriggers',
  Button = 'button',
  Frame = 'frame',
  GlobalFade = 'globalFade',
  GlobalTap = 'globalTap',
  MasterDimmer = 'masterDimmer',
  Show = 'show',
  Slider = 'slider',
}

export type VirtualConsoleInput = {
  /** Canvas height in pixels */
  height: number;
  /** Console pages */
  pages: Array<VirtualConsolePageInput>;
  /** Virtual console document schema version */
  schemaVersion: number;
  /** Drag snap grid in pixels */
  snap?: number | null | undefined;
  /** Canvas width in pixels */
  width: number;
};

/** Whether a master dimmer scales the whole output or only what the controls of its frame put out */
export const enum VirtualConsoleMasterMode {
  Grandmaster = 'grandmaster',
  Submaster = 'submaster',
}

export type VirtualConsolePageInput = {
  /** Top-level controls on this page */
  controls: Array<VirtualConsoleControlInput>;
  /** Stable id of this page */
  id: string;
  /** Page tab label */
  name: string;
};

/** Slider orientation on the virtual console */
export const enum VirtualConsoleSliderOrientation {
  Horizontal = 'horizontal',
  Vertical = 'vertical',
}

/** How a slider value is interpreted */
export const enum VirtualConsoleSliderValueType {
  Dmx = 'dmx',
  Percentage = 'percentage',
}

export type FixtureChannelAssignmentFieldsFragment = {
  publicId: string;
  channelNumber: number;
  createdAt: Date;
  updatedAt: Date;
  fixtureChannelDefinition: {
    publicId: string;
    name: string;
    order: number;
    preset: FixtureChannelPreset;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelRanges: Array<{
      publicId: string;
      dmxStart: number;
      dmxEnd: number;
      description: string;
      createdAt: Date;
      updatedAt: Date;
    }>;
  };
};

export type FixtureChannelRangeFieldsFragment = {
  publicId: string;
  dmxStart: number;
  dmxEnd: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
};

export type FixtureChannelDefinitionFieldsFragment = {
  publicId: string;
  name: string;
  order: number;
  preset: FixtureChannelPreset;
  createdAt: Date;
  updatedAt: Date;
  fixtureChannelRanges: Array<{
    publicId: string;
    dmxStart: number;
    dmxEnd: number;
    description: string;
    createdAt: Date;
    updatedAt: Date;
  }>;
};

export type FixtureChannelModeFieldsFragment = {
  publicId: string;
  name: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  fixtureChannelAssignments: Array<{
    publicId: string;
    channelNumber: number;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelDefinition: {
      publicId: string;
      name: string;
      order: number;
      preset: FixtureChannelPreset;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelRanges: Array<{
        publicId: string;
        dmxStart: number;
        dmxEnd: number;
        description: string;
        createdAt: Date;
        updatedAt: Date;
      }>;
    };
  }>;
};

export type FixtureFieldsFragment = {
  publicId: string;
  name: string;
  weight: number | null;
  width: number | null;
  length: number | null;
  height: number | null;
  beamAngle: number;
  picturePath: string | null;
  picture2dPath: string | null;
  model3dPath: string | null;
  createdAt: Date;
  updatedAt: Date;
  fixtureChannelDefinitions: Array<{
    publicId: string;
    name: string;
    order: number;
    preset: FixtureChannelPreset;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelRanges: Array<{
      publicId: string;
      dmxStart: number;
      dmxEnd: number;
      description: string;
      createdAt: Date;
      updatedAt: Date;
    }>;
  }>;
  fixtureChannelModes: Array<{
    publicId: string;
    name: string;
    order: number;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelAssignments: Array<{
      publicId: string;
      channelNumber: number;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelDefinition: {
        publicId: string;
        name: string;
        order: number;
        preset: FixtureChannelPreset;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelRanges: Array<{
          publicId: string;
          dmxStart: number;
          dmxEnd: number;
          description: string;
          createdAt: Date;
          updatedAt: Date;
        }>;
      };
    }>;
  }>;
  fixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
};

export type GetFixturesQueryVariables = Exact<{ [key: string]: never }>;

export type GetFixturesQuery = {
  fixtures: Array<{
    publicId: string;
    name: string;
    weight: number | null;
    width: number | null;
    length: number | null;
    height: number | null;
    beamAngle: number;
    picturePath: string | null;
    picture2dPath: string | null;
    model3dPath: string | null;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelDefinitions: Array<{
      publicId: string;
      name: string;
      order: number;
      preset: FixtureChannelPreset;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelRanges: Array<{
        publicId: string;
        dmxStart: number;
        dmxEnd: number;
        description: string;
        createdAt: Date;
        updatedAt: Date;
      }>;
    }>;
    fixtureChannelModes: Array<{
      publicId: string;
      name: string;
      order: number;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelAssignments: Array<{
        publicId: string;
        channelNumber: number;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelDefinition: {
          publicId: string;
          name: string;
          order: number;
          preset: FixtureChannelPreset;
          createdAt: Date;
          updatedAt: Date;
          fixtureChannelRanges: Array<{
            publicId: string;
            dmxStart: number;
            dmxEnd: number;
            description: string;
            createdAt: Date;
            updatedAt: Date;
          }>;
        };
      }>;
    }>;
    fixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
  }>;
};

export type GetFixtureQueryVariables = Exact<{
  publicId: string;
}>;

export type GetFixtureQuery = {
  fixture: {
    publicId: string;
    name: string;
    weight: number | null;
    width: number | null;
    length: number | null;
    height: number | null;
    beamAngle: number;
    picturePath: string | null;
    picture2dPath: string | null;
    model3dPath: string | null;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelDefinitions: Array<{
      publicId: string;
      name: string;
      order: number;
      preset: FixtureChannelPreset;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelRanges: Array<{
        publicId: string;
        dmxStart: number;
        dmxEnd: number;
        description: string;
        createdAt: Date;
        updatedAt: Date;
      }>;
    }>;
    fixtureChannelModes: Array<{
      publicId: string;
      name: string;
      order: number;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelAssignments: Array<{
        publicId: string;
        channelNumber: number;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelDefinition: {
          publicId: string;
          name: string;
          order: number;
          preset: FixtureChannelPreset;
          createdAt: Date;
          updatedAt: Date;
          fixtureChannelRanges: Array<{
            publicId: string;
            dmxStart: number;
            dmxEnd: number;
            description: string;
            createdAt: Date;
            updatedAt: Date;
          }>;
        };
      }>;
    }>;
    fixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
  } | null;
};

export type UpdateFixtureMutationVariables = Exact<{
  input: UpdateFixtureInput;
}>;

export type UpdateFixtureMutation = {
  updateFixture: {
    publicId: string;
    name: string;
    weight: number | null;
    width: number | null;
    length: number | null;
    height: number | null;
    beamAngle: number;
    picturePath: string | null;
    picture2dPath: string | null;
    model3dPath: string | null;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelDefinitions: Array<{
      publicId: string;
      name: string;
      order: number;
      preset: FixtureChannelPreset;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelRanges: Array<{
        publicId: string;
        dmxStart: number;
        dmxEnd: number;
        description: string;
        createdAt: Date;
        updatedAt: Date;
      }>;
    }>;
    fixtureChannelModes: Array<{
      publicId: string;
      name: string;
      order: number;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelAssignments: Array<{
        publicId: string;
        channelNumber: number;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelDefinition: {
          publicId: string;
          name: string;
          order: number;
          preset: FixtureChannelPreset;
          createdAt: Date;
          updatedAt: Date;
          fixtureChannelRanges: Array<{
            publicId: string;
            dmxStart: number;
            dmxEnd: number;
            description: string;
            createdAt: Date;
            updatedAt: Date;
          }>;
        };
      }>;
    }>;
    fixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
  };
};

export type CreateFixtureMutationVariables = Exact<{
  input: CreateFixtureInput;
}>;

export type CreateFixtureMutation = {
  createFixture: {
    publicId: string;
    name: string;
    weight: number | null;
    width: number | null;
    length: number | null;
    height: number | null;
    beamAngle: number;
    picturePath: string | null;
    picture2dPath: string | null;
    model3dPath: string | null;
    createdAt: Date;
    updatedAt: Date;
    fixtureChannelDefinitions: Array<{
      publicId: string;
      name: string;
      order: number;
      preset: FixtureChannelPreset;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelRanges: Array<{
        publicId: string;
        dmxStart: number;
        dmxEnd: number;
        description: string;
        createdAt: Date;
        updatedAt: Date;
      }>;
    }>;
    fixtureChannelModes: Array<{
      publicId: string;
      name: string;
      order: number;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelAssignments: Array<{
        publicId: string;
        channelNumber: number;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelDefinition: {
          publicId: string;
          name: string;
          order: number;
          preset: FixtureChannelPreset;
          createdAt: Date;
          updatedAt: Date;
          fixtureChannelRanges: Array<{
            publicId: string;
            dmxStart: number;
            dmxEnd: number;
            description: string;
            createdAt: Date;
            updatedAt: Date;
          }>;
        };
      }>;
    }>;
    fixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
  };
};

export type DeleteFixtureMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteFixtureMutation = { deleteFixture: { publicId: string; deleted: boolean } };

export type ExportFixturesQueryVariables = Exact<{ [key: string]: never }>;

export type ExportFixturesQuery = {
  exportFixtures: {
    schemaVersion: number;
    vendors: Array<{ publicId: string; name: string; createdAt: Date; updatedAt: Date }>;
    fixtures: Array<{
      publicId: string;
      name: string;
      weight: number | null;
      width: number | null;
      length: number | null;
      height: number | null;
      beamAngle: number;
      picturePath: string | null;
      picture2dPath: string | null;
      model3dPath: string | null;
      createdAt: Date;
      updatedAt: Date;
      vendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
      channelDefinitions: Array<{
        publicId: string;
        name: string;
        order: number;
        preset: FixtureChannelPreset;
        createdAt: Date;
        updatedAt: Date;
        ranges: Array<{
          publicId: string;
          dmxStart: number;
          dmxEnd: number;
          description: string;
          createdAt: Date;
          updatedAt: Date;
        }>;
      }>;
      channelModes: Array<{
        publicId: string;
        name: string;
        order: number;
        createdAt: Date;
        updatedAt: Date;
        assignments: Array<{
          publicId: string;
          channelNumber: number;
          channelDefinitionPublicId: string;
          createdAt: Date;
          updatedAt: Date;
        }>;
      }>;
    }>;
  };
};

export type ImportFixturesMutationVariables = Exact<{
  document: ImportFixturesInput;
}>;

export type ImportFixturesMutation = {
  importFixtures: {
    importedCount: number;
    fixtures: Array<{
      publicId: string;
      name: string;
      weight: number | null;
      width: number | null;
      length: number | null;
      height: number | null;
      beamAngle: number;
      picturePath: string | null;
      picture2dPath: string | null;
      model3dPath: string | null;
      createdAt: Date;
      updatedAt: Date;
      fixtureChannelDefinitions: Array<{
        publicId: string;
        name: string;
        order: number;
        preset: FixtureChannelPreset;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelRanges: Array<{
          publicId: string;
          dmxStart: number;
          dmxEnd: number;
          description: string;
          createdAt: Date;
          updatedAt: Date;
        }>;
      }>;
      fixtureChannelModes: Array<{
        publicId: string;
        name: string;
        order: number;
        createdAt: Date;
        updatedAt: Date;
        fixtureChannelAssignments: Array<{
          publicId: string;
          channelNumber: number;
          createdAt: Date;
          updatedAt: Date;
          fixtureChannelDefinition: {
            publicId: string;
            name: string;
            order: number;
            preset: FixtureChannelPreset;
            createdAt: Date;
            updatedAt: Date;
            fixtureChannelRanges: Array<{
              publicId: string;
              dmxStart: number;
              dmxEnd: number;
              description: string;
              createdAt: Date;
              updatedAt: Date;
            }>;
          };
        }>;
      }>;
      fixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
    }>;
  };
};

export type VendorFieldsFragment = { publicId: string; name: string; createdAt: Date; updatedAt: Date };

export type GetFixtureVendorsQueryVariables = Exact<{ [key: string]: never }>;

export type GetFixtureVendorsQuery = {
  fixtureVendors: Array<{ publicId: string; name: string; createdAt: Date; updatedAt: Date }>;
};

export type DeleteFixtureVendorMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteFixtureVendorMutation = { deleteFixtureVendor: { publicId: string; deleted: boolean } };

export type CreateFixtureVendorMutationVariables = Exact<{
  name: string;
}>;

export type CreateFixtureVendorMutation = {
  createFixtureVendor: { publicId: string; name: string; createdAt: Date; updatedAt: Date };
};

export type MidiMappingEntryFieldsFragment = {
  publicId: string;
  name: string;
  controlType: MidiControlType;
  messageType: MidiMessageType;
  channel: number;
  number: number;
  ledType: MidiLedType | null;
  feedback: {
    off: { behavior: number; color: number };
    on: { behavior: number; color: number };
    monitor: { behavior: number; color: number } | null;
  } | null;
};

export type MidiLedOptionFieldsFragment = { name: string; value: number; hex: string | null };

export type MidiLedPaletteFieldsFragment = {
  behaviors: Array<{ name: string; value: number; hex: string | null }>;
  colors: Array<{ name: string; value: number; hex: string | null }>;
};

export type MidiMappingFieldsFragment = {
  publicId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  ledPalettes: {
    rgb: {
      behaviors: Array<{ name: string; value: number; hex: string | null }>;
      colors: Array<{ name: string; value: number; hex: string | null }>;
    } | null;
    single: {
      behaviors: Array<{ name: string; value: number; hex: string | null }>;
      colors: Array<{ name: string; value: number; hex: string | null }>;
    } | null;
  };
  entries: Array<{
    publicId: string;
    name: string;
    controlType: MidiControlType;
    messageType: MidiMessageType;
    channel: number;
    number: number;
    ledType: MidiLedType | null;
    feedback: {
      off: { behavior: number; color: number };
      on: { behavior: number; color: number };
      monitor: { behavior: number; color: number } | null;
    } | null;
  }>;
};

export type GetMidiMappingsQueryVariables = Exact<{ [key: string]: never }>;

export type GetMidiMappingsQuery = {
  midiMappings: Array<{
    publicId: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    ledPalettes: {
      rgb: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
      single: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
    };
    entries: Array<{
      publicId: string;
      name: string;
      controlType: MidiControlType;
      messageType: MidiMessageType;
      channel: number;
      number: number;
      ledType: MidiLedType | null;
      feedback: {
        off: { behavior: number; color: number };
        on: { behavior: number; color: number };
        monitor: { behavior: number; color: number } | null;
      } | null;
    }>;
  }>;
};

export type GetMidiMappingQueryVariables = Exact<{
  publicId: string;
}>;

export type GetMidiMappingQuery = {
  midiMapping: {
    publicId: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    ledPalettes: {
      rgb: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
      single: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
    };
    entries: Array<{
      publicId: string;
      name: string;
      controlType: MidiControlType;
      messageType: MidiMessageType;
      channel: number;
      number: number;
      ledType: MidiLedType | null;
      feedback: {
        off: { behavior: number; color: number };
        on: { behavior: number; color: number };
        monitor: { behavior: number; color: number } | null;
      } | null;
    }>;
  };
};

export type CreateMidiMappingMutationVariables = Exact<{
  name: string;
}>;

export type CreateMidiMappingMutation = {
  createMidiMapping: {
    publicId: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    ledPalettes: {
      rgb: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
      single: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
    };
    entries: Array<{
      publicId: string;
      name: string;
      controlType: MidiControlType;
      messageType: MidiMessageType;
      channel: number;
      number: number;
      ledType: MidiLedType | null;
      feedback: {
        off: { behavior: number; color: number };
        on: { behavior: number; color: number };
        monitor: { behavior: number; color: number } | null;
      } | null;
    }>;
  };
};

export type UpdateMidiMappingMutationVariables = Exact<{
  input: UpdateMidiMappingInput;
}>;

export type UpdateMidiMappingMutation = {
  updateMidiMapping: {
    publicId: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    ledPalettes: {
      rgb: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
      single: {
        behaviors: Array<{ name: string; value: number; hex: string | null }>;
        colors: Array<{ name: string; value: number; hex: string | null }>;
      } | null;
    };
    entries: Array<{
      publicId: string;
      name: string;
      controlType: MidiControlType;
      messageType: MidiMessageType;
      channel: number;
      number: number;
      ledType: MidiLedType | null;
      feedback: {
        off: { behavior: number; color: number };
        on: { behavior: number; color: number };
        monitor: { behavior: number; color: number } | null;
      } | null;
    }>;
  };
};

export type DeleteMidiMappingMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteMidiMappingMutation = { deleteMidiMapping: { publicId: string; deleted: boolean } };

export type AddMidiMappingEntryMutationVariables = Exact<{
  input: AddMidiMappingEntryInput;
}>;

export type AddMidiMappingEntryMutation = {
  addMidiMappingEntry: {
    publicId: string;
    name: string;
    controlType: MidiControlType;
    messageType: MidiMessageType;
    channel: number;
    number: number;
    ledType: MidiLedType | null;
    feedback: {
      off: { behavior: number; color: number };
      on: { behavior: number; color: number };
      monitor: { behavior: number; color: number } | null;
    } | null;
  };
};

export type UpdateMidiMappingEntryMutationVariables = Exact<{
  input: UpdateMidiMappingEntryInput;
}>;

export type UpdateMidiMappingEntryMutation = {
  updateMidiMappingEntry: {
    publicId: string;
    name: string;
    controlType: MidiControlType;
    messageType: MidiMessageType;
    channel: number;
    number: number;
    ledType: MidiLedType | null;
    feedback: {
      off: { behavior: number; color: number };
      on: { behavior: number; color: number };
      monitor: { behavior: number; color: number } | null;
    } | null;
  };
};

export type DeleteMidiMappingEntryMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteMidiMappingEntryMutation = { deleteMidiMappingEntry: { publicId: string; deleted: boolean } };

export type ExportMidiMappingsQueryVariables = Exact<{ [key: string]: never }>;

export type ExportMidiMappingsQuery = {
  exportMidiMappings: {
    schemaVersion: number;
    mappings: Array<{
      publicId: string;
      name: string;
      createdAt: Date;
      updatedAt: Date;
      ledPalettes: {
        rgb: {
          behaviors: Array<{ name: string; value: number; hex: string | null }>;
          colors: Array<{ name: string; value: number; hex: string | null }>;
        } | null;
        single: {
          behaviors: Array<{ name: string; value: number; hex: string | null }>;
          colors: Array<{ name: string; value: number; hex: string | null }>;
        } | null;
      };
      entries: Array<{
        publicId: string;
        name: string;
        controlType: MidiControlType;
        messageType: MidiMessageType;
        channel: number;
        number: number;
        ledType: MidiLedType | null;
        feedback: {
          off: { behavior: number; color: number };
          on: { behavior: number; color: number };
          monitor: { behavior: number; color: number } | null;
        } | null;
      }>;
    }>;
  };
};

export type ImportMidiMappingsMutationVariables = Exact<{
  document: ImportMidiMappingsInput;
}>;

export type ImportMidiMappingsMutation = {
  importMidiMappings: {
    importedCount: number;
    mappings: Array<{
      publicId: string;
      name: string;
      createdAt: Date;
      updatedAt: Date;
      ledPalettes: {
        rgb: {
          behaviors: Array<{ name: string; value: number; hex: string | null }>;
          colors: Array<{ name: string; value: number; hex: string | null }>;
        } | null;
        single: {
          behaviors: Array<{ name: string; value: number; hex: string | null }>;
          colors: Array<{ name: string; value: number; hex: string | null }>;
        } | null;
      };
      entries: Array<{
        publicId: string;
        name: string;
        controlType: MidiControlType;
        messageType: MidiMessageType;
        channel: number;
        number: number;
        ledType: MidiLedType | null;
        feedback: {
          off: { behavior: number; color: number };
          on: { behavior: number; color: number };
          monitor: { behavior: number; color: number } | null;
        } | null;
      }>;
    }>;
  };
};

export type ProjectFieldsFragment = {
  publicId: string;
  name: string;
  environmentType: ProjectEnvironmentType;
  roomWidth: number;
  roomLength: number;
  roomHeight: number;
  createdAt: Date;
  updatedAt: Date;
};

export type VirtualConsoleControlFieldsFragment = {
  id: string;
  type: VirtualConsoleControlType;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  backgroundColor: string;
  borderWidth: number | null;
  borderColor: string | null;
  solo: boolean | null;
  showHeader: boolean | null;
  orientation: VirtualConsoleSliderOrientation | null;
  foregroundColor: string | null;
  fontFamily: string | null;
  fontSize: number | null;
  fontWeight: number | null;
  valueType: VirtualConsoleSliderValueType | null;
  lowerLimit: number | null;
  upperLimit: number | null;
  buttonMode: VirtualConsoleButtonMode | null;
  functionPublicIds: Array<string> | null;
  midiEntryPublicId: string | null;
  midiDeviceSerials: Array<string> | null;
  bandCount: number | null;
  stopRunningFunctions: boolean | null;
  fadeMaxMs: number | null;
  masterMode: VirtualConsoleMasterMode | null;
  showPublicId: string | null;
  channelBindings: Array<{
    projectFixturePublicId: string;
    channelAssignmentPublicId: string;
    channelNumber: number | null;
    channelDefinitionPublicId: string | null;
  }> | null;
  feedback: {
    off: { behavior: number; color: number };
    on: { behavior: number; color: number };
    monitor: { behavior: number; color: number } | null;
  } | null;
  audioBars: Array<{
    mode: VirtualConsoleAudioBarMode;
    minThreshold: number;
    maxThreshold: number;
    functionPublicId: string | null;
    functionName: string | null;
    channelBindings: Array<{
      projectFixturePublicId: string;
      channelAssignmentPublicId: string;
      channelNumber: number | null;
      channelDefinitionPublicId: string | null;
    }> | null;
  }> | null;
  beatBar: {
    minThreshold: number;
    functionPublicId: string | null;
    functionName: string | null;
    timing: { fadeIn: number; hold: number; fadeOut: number } | null;
  } | null;
  tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
};

export type VirtualConsoleFieldsFragment = {
  schemaVersion: number;
  width: number;
  height: number;
  snap: number | null;
  pages: Array<{
    id: string;
    name: string;
    controls: Array<{
      id: string;
      type: VirtualConsoleControlType;
      x: number;
      y: number;
      width: number;
      height: number;
      label: string;
      backgroundColor: string;
      borderWidth: number | null;
      borderColor: string | null;
      solo: boolean | null;
      showHeader: boolean | null;
      orientation: VirtualConsoleSliderOrientation | null;
      foregroundColor: string | null;
      fontFamily: string | null;
      fontSize: number | null;
      fontWeight: number | null;
      valueType: VirtualConsoleSliderValueType | null;
      lowerLimit: number | null;
      upperLimit: number | null;
      buttonMode: VirtualConsoleButtonMode | null;
      functionPublicIds: Array<string> | null;
      midiEntryPublicId: string | null;
      midiDeviceSerials: Array<string> | null;
      bandCount: number | null;
      stopRunningFunctions: boolean | null;
      fadeMaxMs: number | null;
      masterMode: VirtualConsoleMasterMode | null;
      showPublicId: string | null;
      children: Array<{
        id: string;
        type: VirtualConsoleControlType;
        x: number;
        y: number;
        width: number;
        height: number;
        label: string;
        backgroundColor: string;
        borderWidth: number | null;
        borderColor: string | null;
        solo: boolean | null;
        showHeader: boolean | null;
        orientation: VirtualConsoleSliderOrientation | null;
        foregroundColor: string | null;
        fontFamily: string | null;
        fontSize: number | null;
        fontWeight: number | null;
        valueType: VirtualConsoleSliderValueType | null;
        lowerLimit: number | null;
        upperLimit: number | null;
        buttonMode: VirtualConsoleButtonMode | null;
        functionPublicIds: Array<string> | null;
        midiEntryPublicId: string | null;
        midiDeviceSerials: Array<string> | null;
        bandCount: number | null;
        stopRunningFunctions: boolean | null;
        fadeMaxMs: number | null;
        masterMode: VirtualConsoleMasterMode | null;
        showPublicId: string | null;
        children: Array<{
          id: string;
          type: VirtualConsoleControlType;
          x: number;
          y: number;
          width: number;
          height: number;
          label: string;
          backgroundColor: string;
          borderWidth: number | null;
          borderColor: string | null;
          solo: boolean | null;
          showHeader: boolean | null;
          orientation: VirtualConsoleSliderOrientation | null;
          foregroundColor: string | null;
          fontFamily: string | null;
          fontSize: number | null;
          fontWeight: number | null;
          valueType: VirtualConsoleSliderValueType | null;
          lowerLimit: number | null;
          upperLimit: number | null;
          buttonMode: VirtualConsoleButtonMode | null;
          functionPublicIds: Array<string> | null;
          midiEntryPublicId: string | null;
          midiDeviceSerials: Array<string> | null;
          bandCount: number | null;
          stopRunningFunctions: boolean | null;
          fadeMaxMs: number | null;
          masterMode: VirtualConsoleMasterMode | null;
          showPublicId: string | null;
          children: Array<{
            id: string;
            type: VirtualConsoleControlType;
            x: number;
            y: number;
            width: number;
            height: number;
            label: string;
            backgroundColor: string;
            borderWidth: number | null;
            borderColor: string | null;
            solo: boolean | null;
            showHeader: boolean | null;
            orientation: VirtualConsoleSliderOrientation | null;
            foregroundColor: string | null;
            fontFamily: string | null;
            fontSize: number | null;
            fontWeight: number | null;
            valueType: VirtualConsoleSliderValueType | null;
            lowerLimit: number | null;
            upperLimit: number | null;
            buttonMode: VirtualConsoleButtonMode | null;
            functionPublicIds: Array<string> | null;
            midiEntryPublicId: string | null;
            midiDeviceSerials: Array<string> | null;
            bandCount: number | null;
            stopRunningFunctions: boolean | null;
            fadeMaxMs: number | null;
            masterMode: VirtualConsoleMasterMode | null;
            showPublicId: string | null;
            children: Array<{
              id: string;
              type: VirtualConsoleControlType;
              x: number;
              y: number;
              width: number;
              height: number;
              label: string;
              backgroundColor: string;
              borderWidth: number | null;
              borderColor: string | null;
              solo: boolean | null;
              showHeader: boolean | null;
              orientation: VirtualConsoleSliderOrientation | null;
              foregroundColor: string | null;
              fontFamily: string | null;
              fontSize: number | null;
              fontWeight: number | null;
              valueType: VirtualConsoleSliderValueType | null;
              lowerLimit: number | null;
              upperLimit: number | null;
              buttonMode: VirtualConsoleButtonMode | null;
              functionPublicIds: Array<string> | null;
              midiEntryPublicId: string | null;
              midiDeviceSerials: Array<string> | null;
              bandCount: number | null;
              stopRunningFunctions: boolean | null;
              fadeMaxMs: number | null;
              masterMode: VirtualConsoleMasterMode | null;
              showPublicId: string | null;
              children: Array<{
                id: string;
                type: VirtualConsoleControlType;
                x: number;
                y: number;
                width: number;
                height: number;
                label: string;
                backgroundColor: string;
                borderWidth: number | null;
                borderColor: string | null;
                solo: boolean | null;
                showHeader: boolean | null;
                orientation: VirtualConsoleSliderOrientation | null;
                foregroundColor: string | null;
                fontFamily: string | null;
                fontSize: number | null;
                fontWeight: number | null;
                valueType: VirtualConsoleSliderValueType | null;
                lowerLimit: number | null;
                upperLimit: number | null;
                buttonMode: VirtualConsoleButtonMode | null;
                functionPublicIds: Array<string> | null;
                midiEntryPublicId: string | null;
                midiDeviceSerials: Array<string> | null;
                bandCount: number | null;
                stopRunningFunctions: boolean | null;
                fadeMaxMs: number | null;
                masterMode: VirtualConsoleMasterMode | null;
                showPublicId: string | null;
                children: Array<{
                  id: string;
                  type: VirtualConsoleControlType;
                  x: number;
                  y: number;
                  width: number;
                  height: number;
                  label: string;
                  backgroundColor: string;
                  borderWidth: number | null;
                  borderColor: string | null;
                  solo: boolean | null;
                  showHeader: boolean | null;
                  orientation: VirtualConsoleSliderOrientation | null;
                  foregroundColor: string | null;
                  fontFamily: string | null;
                  fontSize: number | null;
                  fontWeight: number | null;
                  valueType: VirtualConsoleSliderValueType | null;
                  lowerLimit: number | null;
                  upperLimit: number | null;
                  buttonMode: VirtualConsoleButtonMode | null;
                  functionPublicIds: Array<string> | null;
                  midiEntryPublicId: string | null;
                  midiDeviceSerials: Array<string> | null;
                  bandCount: number | null;
                  stopRunningFunctions: boolean | null;
                  fadeMaxMs: number | null;
                  masterMode: VirtualConsoleMasterMode | null;
                  showPublicId: string | null;
                  children: Array<{
                    id: string;
                    type: VirtualConsoleControlType;
                    x: number;
                    y: number;
                    width: number;
                    height: number;
                    label: string;
                    backgroundColor: string;
                    borderWidth: number | null;
                    borderColor: string | null;
                    solo: boolean | null;
                    showHeader: boolean | null;
                    orientation: VirtualConsoleSliderOrientation | null;
                    foregroundColor: string | null;
                    fontFamily: string | null;
                    fontSize: number | null;
                    fontWeight: number | null;
                    valueType: VirtualConsoleSliderValueType | null;
                    lowerLimit: number | null;
                    upperLimit: number | null;
                    buttonMode: VirtualConsoleButtonMode | null;
                    functionPublicIds: Array<string> | null;
                    midiEntryPublicId: string | null;
                    midiDeviceSerials: Array<string> | null;
                    bandCount: number | null;
                    stopRunningFunctions: boolean | null;
                    fadeMaxMs: number | null;
                    masterMode: VirtualConsoleMasterMode | null;
                    showPublicId: string | null;
                    channelBindings: Array<{
                      projectFixturePublicId: string;
                      channelAssignmentPublicId: string;
                      channelNumber: number | null;
                      channelDefinitionPublicId: string | null;
                    }> | null;
                    feedback: {
                      off: { behavior: number; color: number };
                      on: { behavior: number; color: number };
                      monitor: { behavior: number; color: number } | null;
                    } | null;
                    audioBars: Array<{
                      mode: VirtualConsoleAudioBarMode;
                      minThreshold: number;
                      maxThreshold: number;
                      functionPublicId: string | null;
                      functionName: string | null;
                      channelBindings: Array<{
                        projectFixturePublicId: string;
                        channelAssignmentPublicId: string;
                        channelNumber: number | null;
                        channelDefinitionPublicId: string | null;
                      }> | null;
                    }> | null;
                    beatBar: {
                      minThreshold: number;
                      functionPublicId: string | null;
                      functionName: string | null;
                      timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                    } | null;
                    tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                  }> | null;
                  channelBindings: Array<{
                    projectFixturePublicId: string;
                    channelAssignmentPublicId: string;
                    channelNumber: number | null;
                    channelDefinitionPublicId: string | null;
                  }> | null;
                  feedback: {
                    off: { behavior: number; color: number };
                    on: { behavior: number; color: number };
                    monitor: { behavior: number; color: number } | null;
                  } | null;
                  audioBars: Array<{
                    mode: VirtualConsoleAudioBarMode;
                    minThreshold: number;
                    maxThreshold: number;
                    functionPublicId: string | null;
                    functionName: string | null;
                    channelBindings: Array<{
                      projectFixturePublicId: string;
                      channelAssignmentPublicId: string;
                      channelNumber: number | null;
                      channelDefinitionPublicId: string | null;
                    }> | null;
                  }> | null;
                  beatBar: {
                    minThreshold: number;
                    functionPublicId: string | null;
                    functionName: string | null;
                    timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                  } | null;
                  tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                }> | null;
                channelBindings: Array<{
                  projectFixturePublicId: string;
                  channelAssignmentPublicId: string;
                  channelNumber: number | null;
                  channelDefinitionPublicId: string | null;
                }> | null;
                feedback: {
                  off: { behavior: number; color: number };
                  on: { behavior: number; color: number };
                  monitor: { behavior: number; color: number } | null;
                } | null;
                audioBars: Array<{
                  mode: VirtualConsoleAudioBarMode;
                  minThreshold: number;
                  maxThreshold: number;
                  functionPublicId: string | null;
                  functionName: string | null;
                  channelBindings: Array<{
                    projectFixturePublicId: string;
                    channelAssignmentPublicId: string;
                    channelNumber: number | null;
                    channelDefinitionPublicId: string | null;
                  }> | null;
                }> | null;
                beatBar: {
                  minThreshold: number;
                  functionPublicId: string | null;
                  functionName: string | null;
                  timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                } | null;
                tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
              }> | null;
              channelBindings: Array<{
                projectFixturePublicId: string;
                channelAssignmentPublicId: string;
                channelNumber: number | null;
                channelDefinitionPublicId: string | null;
              }> | null;
              feedback: {
                off: { behavior: number; color: number };
                on: { behavior: number; color: number };
                monitor: { behavior: number; color: number } | null;
              } | null;
              audioBars: Array<{
                mode: VirtualConsoleAudioBarMode;
                minThreshold: number;
                maxThreshold: number;
                functionPublicId: string | null;
                functionName: string | null;
                channelBindings: Array<{
                  projectFixturePublicId: string;
                  channelAssignmentPublicId: string;
                  channelNumber: number | null;
                  channelDefinitionPublicId: string | null;
                }> | null;
              }> | null;
              beatBar: {
                minThreshold: number;
                functionPublicId: string | null;
                functionName: string | null;
                timing: { fadeIn: number; hold: number; fadeOut: number } | null;
              } | null;
              tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
            }> | null;
            channelBindings: Array<{
              projectFixturePublicId: string;
              channelAssignmentPublicId: string;
              channelNumber: number | null;
              channelDefinitionPublicId: string | null;
            }> | null;
            feedback: {
              off: { behavior: number; color: number };
              on: { behavior: number; color: number };
              monitor: { behavior: number; color: number } | null;
            } | null;
            audioBars: Array<{
              mode: VirtualConsoleAudioBarMode;
              minThreshold: number;
              maxThreshold: number;
              functionPublicId: string | null;
              functionName: string | null;
              channelBindings: Array<{
                projectFixturePublicId: string;
                channelAssignmentPublicId: string;
                channelNumber: number | null;
                channelDefinitionPublicId: string | null;
              }> | null;
            }> | null;
            beatBar: {
              minThreshold: number;
              functionPublicId: string | null;
              functionName: string | null;
              timing: { fadeIn: number; hold: number; fadeOut: number } | null;
            } | null;
            tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
          }> | null;
          channelBindings: Array<{
            projectFixturePublicId: string;
            channelAssignmentPublicId: string;
            channelNumber: number | null;
            channelDefinitionPublicId: string | null;
          }> | null;
          feedback: {
            off: { behavior: number; color: number };
            on: { behavior: number; color: number };
            monitor: { behavior: number; color: number } | null;
          } | null;
          audioBars: Array<{
            mode: VirtualConsoleAudioBarMode;
            minThreshold: number;
            maxThreshold: number;
            functionPublicId: string | null;
            functionName: string | null;
            channelBindings: Array<{
              projectFixturePublicId: string;
              channelAssignmentPublicId: string;
              channelNumber: number | null;
              channelDefinitionPublicId: string | null;
            }> | null;
          }> | null;
          beatBar: {
            minThreshold: number;
            functionPublicId: string | null;
            functionName: string | null;
            timing: { fadeIn: number; hold: number; fadeOut: number } | null;
          } | null;
          tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
        }> | null;
        channelBindings: Array<{
          projectFixturePublicId: string;
          channelAssignmentPublicId: string;
          channelNumber: number | null;
          channelDefinitionPublicId: string | null;
        }> | null;
        feedback: {
          off: { behavior: number; color: number };
          on: { behavior: number; color: number };
          monitor: { behavior: number; color: number } | null;
        } | null;
        audioBars: Array<{
          mode: VirtualConsoleAudioBarMode;
          minThreshold: number;
          maxThreshold: number;
          functionPublicId: string | null;
          functionName: string | null;
          channelBindings: Array<{
            projectFixturePublicId: string;
            channelAssignmentPublicId: string;
            channelNumber: number | null;
            channelDefinitionPublicId: string | null;
          }> | null;
        }> | null;
        beatBar: {
          minThreshold: number;
          functionPublicId: string | null;
          functionName: string | null;
          timing: { fadeIn: number; hold: number; fadeOut: number } | null;
        } | null;
        tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
      }> | null;
      channelBindings: Array<{
        projectFixturePublicId: string;
        channelAssignmentPublicId: string;
        channelNumber: number | null;
        channelDefinitionPublicId: string | null;
      }> | null;
      feedback: {
        off: { behavior: number; color: number };
        on: { behavior: number; color: number };
        monitor: { behavior: number; color: number } | null;
      } | null;
      audioBars: Array<{
        mode: VirtualConsoleAudioBarMode;
        minThreshold: number;
        maxThreshold: number;
        functionPublicId: string | null;
        functionName: string | null;
        channelBindings: Array<{
          projectFixturePublicId: string;
          channelAssignmentPublicId: string;
          channelNumber: number | null;
          channelDefinitionPublicId: string | null;
        }> | null;
      }> | null;
      beatBar: {
        minThreshold: number;
        functionPublicId: string | null;
        functionName: string | null;
        timing: { fadeIn: number; hold: number; fadeOut: number } | null;
      } | null;
      tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
    }>;
  }>;
};

export type ProjectFixtureFieldsFragment = {
  publicId: string;
  startAddress: number;
  transform: Array<number>;
  createdAt: Date;
  updatedAt: Date;
  fixture: {
    publicId: string;
    name: string;
    model3dPath: string | null;
    beamAngle: number;
    fixtureVendor: { publicId: string; name: string };
  };
  channelMode: {
    publicId: string;
    name: string;
    fixtureChannelAssignments: Array<{
      publicId: string;
      channelNumber: number;
      fixtureChannelDefinition: {
        name: string;
        preset: FixtureChannelPreset;
        fixtureChannelRanges: Array<{ dmxStart: number; dmxEnd: number; description: string }>;
      };
    }>;
  };
};

export type Project3dObjectFieldsFragment = {
  publicId: string;
  name: string;
  sizeX: number | null;
  sizeY: number | null;
  sizeZ: number | null;
  transform: Array<number>;
  createdAt: Date;
  updatedAt: Date;
  sceneObjectType: {
    publicId: string;
    name: string;
    geometryKind: SceneObjectGeometryKind;
    modelPath: string | null;
    isScalable: boolean;
    defaultSizeX: number;
    defaultSizeY: number;
    defaultSizeZ: number;
    createdAt: Date;
    updatedAt: Date;
  };
};

export type GetSceneObjectTypesQueryVariables = Exact<{ [key: string]: never }>;

export type GetSceneObjectTypesQuery = {
  sceneObjectTypes: Array<{
    publicId: string;
    name: string;
    geometryKind: SceneObjectGeometryKind;
    modelPath: string | null;
    isScalable: boolean;
    defaultSizeX: number;
    defaultSizeY: number;
    defaultSizeZ: number;
    createdAt: Date;
    updatedAt: Date;
  }>;
};

export type GetProjectsQueryVariables = Exact<{ [key: string]: never }>;

export type GetProjectsQuery = {
  projects: Array<{
    publicId: string;
    name: string;
    environmentType: ProjectEnvironmentType;
    roomWidth: number;
    roomLength: number;
    roomHeight: number;
    createdAt: Date;
    updatedAt: Date;
  }>;
};

export type GetProjectVirtualConsoleQueryVariables = Exact<{
  publicId: string;
}>;

export type GetProjectVirtualConsoleQuery = {
  projectVirtualConsole: {
    schemaVersion: number;
    width: number;
    height: number;
    snap: number | null;
    pages: Array<{
      id: string;
      name: string;
      controls: Array<{
        id: string;
        type: VirtualConsoleControlType;
        x: number;
        y: number;
        width: number;
        height: number;
        label: string;
        backgroundColor: string;
        borderWidth: number | null;
        borderColor: string | null;
        solo: boolean | null;
        showHeader: boolean | null;
        orientation: VirtualConsoleSliderOrientation | null;
        foregroundColor: string | null;
        fontFamily: string | null;
        fontSize: number | null;
        fontWeight: number | null;
        valueType: VirtualConsoleSliderValueType | null;
        lowerLimit: number | null;
        upperLimit: number | null;
        buttonMode: VirtualConsoleButtonMode | null;
        functionPublicIds: Array<string> | null;
        midiEntryPublicId: string | null;
        midiDeviceSerials: Array<string> | null;
        bandCount: number | null;
        stopRunningFunctions: boolean | null;
        fadeMaxMs: number | null;
        masterMode: VirtualConsoleMasterMode | null;
        showPublicId: string | null;
        children: Array<{
          id: string;
          type: VirtualConsoleControlType;
          x: number;
          y: number;
          width: number;
          height: number;
          label: string;
          backgroundColor: string;
          borderWidth: number | null;
          borderColor: string | null;
          solo: boolean | null;
          showHeader: boolean | null;
          orientation: VirtualConsoleSliderOrientation | null;
          foregroundColor: string | null;
          fontFamily: string | null;
          fontSize: number | null;
          fontWeight: number | null;
          valueType: VirtualConsoleSliderValueType | null;
          lowerLimit: number | null;
          upperLimit: number | null;
          buttonMode: VirtualConsoleButtonMode | null;
          functionPublicIds: Array<string> | null;
          midiEntryPublicId: string | null;
          midiDeviceSerials: Array<string> | null;
          bandCount: number | null;
          stopRunningFunctions: boolean | null;
          fadeMaxMs: number | null;
          masterMode: VirtualConsoleMasterMode | null;
          showPublicId: string | null;
          children: Array<{
            id: string;
            type: VirtualConsoleControlType;
            x: number;
            y: number;
            width: number;
            height: number;
            label: string;
            backgroundColor: string;
            borderWidth: number | null;
            borderColor: string | null;
            solo: boolean | null;
            showHeader: boolean | null;
            orientation: VirtualConsoleSliderOrientation | null;
            foregroundColor: string | null;
            fontFamily: string | null;
            fontSize: number | null;
            fontWeight: number | null;
            valueType: VirtualConsoleSliderValueType | null;
            lowerLimit: number | null;
            upperLimit: number | null;
            buttonMode: VirtualConsoleButtonMode | null;
            functionPublicIds: Array<string> | null;
            midiEntryPublicId: string | null;
            midiDeviceSerials: Array<string> | null;
            bandCount: number | null;
            stopRunningFunctions: boolean | null;
            fadeMaxMs: number | null;
            masterMode: VirtualConsoleMasterMode | null;
            showPublicId: string | null;
            children: Array<{
              id: string;
              type: VirtualConsoleControlType;
              x: number;
              y: number;
              width: number;
              height: number;
              label: string;
              backgroundColor: string;
              borderWidth: number | null;
              borderColor: string | null;
              solo: boolean | null;
              showHeader: boolean | null;
              orientation: VirtualConsoleSliderOrientation | null;
              foregroundColor: string | null;
              fontFamily: string | null;
              fontSize: number | null;
              fontWeight: number | null;
              valueType: VirtualConsoleSliderValueType | null;
              lowerLimit: number | null;
              upperLimit: number | null;
              buttonMode: VirtualConsoleButtonMode | null;
              functionPublicIds: Array<string> | null;
              midiEntryPublicId: string | null;
              midiDeviceSerials: Array<string> | null;
              bandCount: number | null;
              stopRunningFunctions: boolean | null;
              fadeMaxMs: number | null;
              masterMode: VirtualConsoleMasterMode | null;
              showPublicId: string | null;
              children: Array<{
                id: string;
                type: VirtualConsoleControlType;
                x: number;
                y: number;
                width: number;
                height: number;
                label: string;
                backgroundColor: string;
                borderWidth: number | null;
                borderColor: string | null;
                solo: boolean | null;
                showHeader: boolean | null;
                orientation: VirtualConsoleSliderOrientation | null;
                foregroundColor: string | null;
                fontFamily: string | null;
                fontSize: number | null;
                fontWeight: number | null;
                valueType: VirtualConsoleSliderValueType | null;
                lowerLimit: number | null;
                upperLimit: number | null;
                buttonMode: VirtualConsoleButtonMode | null;
                functionPublicIds: Array<string> | null;
                midiEntryPublicId: string | null;
                midiDeviceSerials: Array<string> | null;
                bandCount: number | null;
                stopRunningFunctions: boolean | null;
                fadeMaxMs: number | null;
                masterMode: VirtualConsoleMasterMode | null;
                showPublicId: string | null;
                children: Array<{
                  id: string;
                  type: VirtualConsoleControlType;
                  x: number;
                  y: number;
                  width: number;
                  height: number;
                  label: string;
                  backgroundColor: string;
                  borderWidth: number | null;
                  borderColor: string | null;
                  solo: boolean | null;
                  showHeader: boolean | null;
                  orientation: VirtualConsoleSliderOrientation | null;
                  foregroundColor: string | null;
                  fontFamily: string | null;
                  fontSize: number | null;
                  fontWeight: number | null;
                  valueType: VirtualConsoleSliderValueType | null;
                  lowerLimit: number | null;
                  upperLimit: number | null;
                  buttonMode: VirtualConsoleButtonMode | null;
                  functionPublicIds: Array<string> | null;
                  midiEntryPublicId: string | null;
                  midiDeviceSerials: Array<string> | null;
                  bandCount: number | null;
                  stopRunningFunctions: boolean | null;
                  fadeMaxMs: number | null;
                  masterMode: VirtualConsoleMasterMode | null;
                  showPublicId: string | null;
                  children: Array<{
                    id: string;
                    type: VirtualConsoleControlType;
                    x: number;
                    y: number;
                    width: number;
                    height: number;
                    label: string;
                    backgroundColor: string;
                    borderWidth: number | null;
                    borderColor: string | null;
                    solo: boolean | null;
                    showHeader: boolean | null;
                    orientation: VirtualConsoleSliderOrientation | null;
                    foregroundColor: string | null;
                    fontFamily: string | null;
                    fontSize: number | null;
                    fontWeight: number | null;
                    valueType: VirtualConsoleSliderValueType | null;
                    lowerLimit: number | null;
                    upperLimit: number | null;
                    buttonMode: VirtualConsoleButtonMode | null;
                    functionPublicIds: Array<string> | null;
                    midiEntryPublicId: string | null;
                    midiDeviceSerials: Array<string> | null;
                    bandCount: number | null;
                    stopRunningFunctions: boolean | null;
                    fadeMaxMs: number | null;
                    masterMode: VirtualConsoleMasterMode | null;
                    showPublicId: string | null;
                    children: Array<{
                      id: string;
                      type: VirtualConsoleControlType;
                      x: number;
                      y: number;
                      width: number;
                      height: number;
                      label: string;
                      backgroundColor: string;
                      borderWidth: number | null;
                      borderColor: string | null;
                      solo: boolean | null;
                      showHeader: boolean | null;
                      orientation: VirtualConsoleSliderOrientation | null;
                      foregroundColor: string | null;
                      fontFamily: string | null;
                      fontSize: number | null;
                      fontWeight: number | null;
                      valueType: VirtualConsoleSliderValueType | null;
                      lowerLimit: number | null;
                      upperLimit: number | null;
                      buttonMode: VirtualConsoleButtonMode | null;
                      functionPublicIds: Array<string> | null;
                      midiEntryPublicId: string | null;
                      midiDeviceSerials: Array<string> | null;
                      bandCount: number | null;
                      stopRunningFunctions: boolean | null;
                      fadeMaxMs: number | null;
                      masterMode: VirtualConsoleMasterMode | null;
                      showPublicId: string | null;
                      channelBindings: Array<{
                        projectFixturePublicId: string;
                        channelAssignmentPublicId: string;
                        channelNumber: number | null;
                        channelDefinitionPublicId: string | null;
                      }> | null;
                      feedback: {
                        off: { behavior: number; color: number };
                        on: { behavior: number; color: number };
                        monitor: { behavior: number; color: number } | null;
                      } | null;
                      audioBars: Array<{
                        mode: VirtualConsoleAudioBarMode;
                        minThreshold: number;
                        maxThreshold: number;
                        functionPublicId: string | null;
                        functionName: string | null;
                        channelBindings: Array<{
                          projectFixturePublicId: string;
                          channelAssignmentPublicId: string;
                          channelNumber: number | null;
                          channelDefinitionPublicId: string | null;
                        }> | null;
                      }> | null;
                      beatBar: {
                        minThreshold: number;
                        functionPublicId: string | null;
                        functionName: string | null;
                        timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                      } | null;
                      tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                    }> | null;
                    channelBindings: Array<{
                      projectFixturePublicId: string;
                      channelAssignmentPublicId: string;
                      channelNumber: number | null;
                      channelDefinitionPublicId: string | null;
                    }> | null;
                    feedback: {
                      off: { behavior: number; color: number };
                      on: { behavior: number; color: number };
                      monitor: { behavior: number; color: number } | null;
                    } | null;
                    audioBars: Array<{
                      mode: VirtualConsoleAudioBarMode;
                      minThreshold: number;
                      maxThreshold: number;
                      functionPublicId: string | null;
                      functionName: string | null;
                      channelBindings: Array<{
                        projectFixturePublicId: string;
                        channelAssignmentPublicId: string;
                        channelNumber: number | null;
                        channelDefinitionPublicId: string | null;
                      }> | null;
                    }> | null;
                    beatBar: {
                      minThreshold: number;
                      functionPublicId: string | null;
                      functionName: string | null;
                      timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                    } | null;
                    tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                  }> | null;
                  channelBindings: Array<{
                    projectFixturePublicId: string;
                    channelAssignmentPublicId: string;
                    channelNumber: number | null;
                    channelDefinitionPublicId: string | null;
                  }> | null;
                  feedback: {
                    off: { behavior: number; color: number };
                    on: { behavior: number; color: number };
                    monitor: { behavior: number; color: number } | null;
                  } | null;
                  audioBars: Array<{
                    mode: VirtualConsoleAudioBarMode;
                    minThreshold: number;
                    maxThreshold: number;
                    functionPublicId: string | null;
                    functionName: string | null;
                    channelBindings: Array<{
                      projectFixturePublicId: string;
                      channelAssignmentPublicId: string;
                      channelNumber: number | null;
                      channelDefinitionPublicId: string | null;
                    }> | null;
                  }> | null;
                  beatBar: {
                    minThreshold: number;
                    functionPublicId: string | null;
                    functionName: string | null;
                    timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                  } | null;
                  tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                }> | null;
                channelBindings: Array<{
                  projectFixturePublicId: string;
                  channelAssignmentPublicId: string;
                  channelNumber: number | null;
                  channelDefinitionPublicId: string | null;
                }> | null;
                feedback: {
                  off: { behavior: number; color: number };
                  on: { behavior: number; color: number };
                  monitor: { behavior: number; color: number } | null;
                } | null;
                audioBars: Array<{
                  mode: VirtualConsoleAudioBarMode;
                  minThreshold: number;
                  maxThreshold: number;
                  functionPublicId: string | null;
                  functionName: string | null;
                  channelBindings: Array<{
                    projectFixturePublicId: string;
                    channelAssignmentPublicId: string;
                    channelNumber: number | null;
                    channelDefinitionPublicId: string | null;
                  }> | null;
                }> | null;
                beatBar: {
                  minThreshold: number;
                  functionPublicId: string | null;
                  functionName: string | null;
                  timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                } | null;
                tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
              }> | null;
              channelBindings: Array<{
                projectFixturePublicId: string;
                channelAssignmentPublicId: string;
                channelNumber: number | null;
                channelDefinitionPublicId: string | null;
              }> | null;
              feedback: {
                off: { behavior: number; color: number };
                on: { behavior: number; color: number };
                monitor: { behavior: number; color: number } | null;
              } | null;
              audioBars: Array<{
                mode: VirtualConsoleAudioBarMode;
                minThreshold: number;
                maxThreshold: number;
                functionPublicId: string | null;
                functionName: string | null;
                channelBindings: Array<{
                  projectFixturePublicId: string;
                  channelAssignmentPublicId: string;
                  channelNumber: number | null;
                  channelDefinitionPublicId: string | null;
                }> | null;
              }> | null;
              beatBar: {
                minThreshold: number;
                functionPublicId: string | null;
                functionName: string | null;
                timing: { fadeIn: number; hold: number; fadeOut: number } | null;
              } | null;
              tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
            }> | null;
            channelBindings: Array<{
              projectFixturePublicId: string;
              channelAssignmentPublicId: string;
              channelNumber: number | null;
              channelDefinitionPublicId: string | null;
            }> | null;
            feedback: {
              off: { behavior: number; color: number };
              on: { behavior: number; color: number };
              monitor: { behavior: number; color: number } | null;
            } | null;
            audioBars: Array<{
              mode: VirtualConsoleAudioBarMode;
              minThreshold: number;
              maxThreshold: number;
              functionPublicId: string | null;
              functionName: string | null;
              channelBindings: Array<{
                projectFixturePublicId: string;
                channelAssignmentPublicId: string;
                channelNumber: number | null;
                channelDefinitionPublicId: string | null;
              }> | null;
            }> | null;
            beatBar: {
              minThreshold: number;
              functionPublicId: string | null;
              functionName: string | null;
              timing: { fadeIn: number; hold: number; fadeOut: number } | null;
            } | null;
            tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
          }> | null;
          channelBindings: Array<{
            projectFixturePublicId: string;
            channelAssignmentPublicId: string;
            channelNumber: number | null;
            channelDefinitionPublicId: string | null;
          }> | null;
          feedback: {
            off: { behavior: number; color: number };
            on: { behavior: number; color: number };
            monitor: { behavior: number; color: number } | null;
          } | null;
          audioBars: Array<{
            mode: VirtualConsoleAudioBarMode;
            minThreshold: number;
            maxThreshold: number;
            functionPublicId: string | null;
            functionName: string | null;
            channelBindings: Array<{
              projectFixturePublicId: string;
              channelAssignmentPublicId: string;
              channelNumber: number | null;
              channelDefinitionPublicId: string | null;
            }> | null;
          }> | null;
          beatBar: {
            minThreshold: number;
            functionPublicId: string | null;
            functionName: string | null;
            timing: { fadeIn: number; hold: number; fadeOut: number } | null;
          } | null;
          tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
        }> | null;
        channelBindings: Array<{
          projectFixturePublicId: string;
          channelAssignmentPublicId: string;
          channelNumber: number | null;
          channelDefinitionPublicId: string | null;
        }> | null;
        feedback: {
          off: { behavior: number; color: number };
          on: { behavior: number; color: number };
          monitor: { behavior: number; color: number } | null;
        } | null;
        audioBars: Array<{
          mode: VirtualConsoleAudioBarMode;
          minThreshold: number;
          maxThreshold: number;
          functionPublicId: string | null;
          functionName: string | null;
          channelBindings: Array<{
            projectFixturePublicId: string;
            channelAssignmentPublicId: string;
            channelNumber: number | null;
            channelDefinitionPublicId: string | null;
          }> | null;
        }> | null;
        beatBar: {
          minThreshold: number;
          functionPublicId: string | null;
          functionName: string | null;
          timing: { fadeIn: number; hold: number; fadeOut: number } | null;
        } | null;
        tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
      }>;
    }>;
  } | null;
};

export type GetProjectQueryVariables = Exact<{
  publicId: string;
}>;

export type GetProjectQuery = {
  project: {
    publicId: string;
    name: string;
    environmentType: ProjectEnvironmentType;
    roomWidth: number;
    roomLength: number;
    roomHeight: number;
    createdAt: Date;
    updatedAt: Date;
    virtualConsole: {
      schemaVersion: number;
      width: number;
      height: number;
      snap: number | null;
      pages: Array<{
        id: string;
        name: string;
        controls: Array<{
          id: string;
          type: VirtualConsoleControlType;
          x: number;
          y: number;
          width: number;
          height: number;
          label: string;
          backgroundColor: string;
          borderWidth: number | null;
          borderColor: string | null;
          solo: boolean | null;
          showHeader: boolean | null;
          orientation: VirtualConsoleSliderOrientation | null;
          foregroundColor: string | null;
          fontFamily: string | null;
          fontSize: number | null;
          fontWeight: number | null;
          valueType: VirtualConsoleSliderValueType | null;
          lowerLimit: number | null;
          upperLimit: number | null;
          buttonMode: VirtualConsoleButtonMode | null;
          functionPublicIds: Array<string> | null;
          midiEntryPublicId: string | null;
          midiDeviceSerials: Array<string> | null;
          bandCount: number | null;
          stopRunningFunctions: boolean | null;
          fadeMaxMs: number | null;
          masterMode: VirtualConsoleMasterMode | null;
          showPublicId: string | null;
          children: Array<{
            id: string;
            type: VirtualConsoleControlType;
            x: number;
            y: number;
            width: number;
            height: number;
            label: string;
            backgroundColor: string;
            borderWidth: number | null;
            borderColor: string | null;
            solo: boolean | null;
            showHeader: boolean | null;
            orientation: VirtualConsoleSliderOrientation | null;
            foregroundColor: string | null;
            fontFamily: string | null;
            fontSize: number | null;
            fontWeight: number | null;
            valueType: VirtualConsoleSliderValueType | null;
            lowerLimit: number | null;
            upperLimit: number | null;
            buttonMode: VirtualConsoleButtonMode | null;
            functionPublicIds: Array<string> | null;
            midiEntryPublicId: string | null;
            midiDeviceSerials: Array<string> | null;
            bandCount: number | null;
            stopRunningFunctions: boolean | null;
            fadeMaxMs: number | null;
            masterMode: VirtualConsoleMasterMode | null;
            showPublicId: string | null;
            children: Array<{
              id: string;
              type: VirtualConsoleControlType;
              x: number;
              y: number;
              width: number;
              height: number;
              label: string;
              backgroundColor: string;
              borderWidth: number | null;
              borderColor: string | null;
              solo: boolean | null;
              showHeader: boolean | null;
              orientation: VirtualConsoleSliderOrientation | null;
              foregroundColor: string | null;
              fontFamily: string | null;
              fontSize: number | null;
              fontWeight: number | null;
              valueType: VirtualConsoleSliderValueType | null;
              lowerLimit: number | null;
              upperLimit: number | null;
              buttonMode: VirtualConsoleButtonMode | null;
              functionPublicIds: Array<string> | null;
              midiEntryPublicId: string | null;
              midiDeviceSerials: Array<string> | null;
              bandCount: number | null;
              stopRunningFunctions: boolean | null;
              fadeMaxMs: number | null;
              masterMode: VirtualConsoleMasterMode | null;
              showPublicId: string | null;
              children: Array<{
                id: string;
                type: VirtualConsoleControlType;
                x: number;
                y: number;
                width: number;
                height: number;
                label: string;
                backgroundColor: string;
                borderWidth: number | null;
                borderColor: string | null;
                solo: boolean | null;
                showHeader: boolean | null;
                orientation: VirtualConsoleSliderOrientation | null;
                foregroundColor: string | null;
                fontFamily: string | null;
                fontSize: number | null;
                fontWeight: number | null;
                valueType: VirtualConsoleSliderValueType | null;
                lowerLimit: number | null;
                upperLimit: number | null;
                buttonMode: VirtualConsoleButtonMode | null;
                functionPublicIds: Array<string> | null;
                midiEntryPublicId: string | null;
                midiDeviceSerials: Array<string> | null;
                bandCount: number | null;
                stopRunningFunctions: boolean | null;
                fadeMaxMs: number | null;
                masterMode: VirtualConsoleMasterMode | null;
                showPublicId: string | null;
                children: Array<{
                  id: string;
                  type: VirtualConsoleControlType;
                  x: number;
                  y: number;
                  width: number;
                  height: number;
                  label: string;
                  backgroundColor: string;
                  borderWidth: number | null;
                  borderColor: string | null;
                  solo: boolean | null;
                  showHeader: boolean | null;
                  orientation: VirtualConsoleSliderOrientation | null;
                  foregroundColor: string | null;
                  fontFamily: string | null;
                  fontSize: number | null;
                  fontWeight: number | null;
                  valueType: VirtualConsoleSliderValueType | null;
                  lowerLimit: number | null;
                  upperLimit: number | null;
                  buttonMode: VirtualConsoleButtonMode | null;
                  functionPublicIds: Array<string> | null;
                  midiEntryPublicId: string | null;
                  midiDeviceSerials: Array<string> | null;
                  bandCount: number | null;
                  stopRunningFunctions: boolean | null;
                  fadeMaxMs: number | null;
                  masterMode: VirtualConsoleMasterMode | null;
                  showPublicId: string | null;
                  children: Array<{
                    id: string;
                    type: VirtualConsoleControlType;
                    x: number;
                    y: number;
                    width: number;
                    height: number;
                    label: string;
                    backgroundColor: string;
                    borderWidth: number | null;
                    borderColor: string | null;
                    solo: boolean | null;
                    showHeader: boolean | null;
                    orientation: VirtualConsoleSliderOrientation | null;
                    foregroundColor: string | null;
                    fontFamily: string | null;
                    fontSize: number | null;
                    fontWeight: number | null;
                    valueType: VirtualConsoleSliderValueType | null;
                    lowerLimit: number | null;
                    upperLimit: number | null;
                    buttonMode: VirtualConsoleButtonMode | null;
                    functionPublicIds: Array<string> | null;
                    midiEntryPublicId: string | null;
                    midiDeviceSerials: Array<string> | null;
                    bandCount: number | null;
                    stopRunningFunctions: boolean | null;
                    fadeMaxMs: number | null;
                    masterMode: VirtualConsoleMasterMode | null;
                    showPublicId: string | null;
                    children: Array<{
                      id: string;
                      type: VirtualConsoleControlType;
                      x: number;
                      y: number;
                      width: number;
                      height: number;
                      label: string;
                      backgroundColor: string;
                      borderWidth: number | null;
                      borderColor: string | null;
                      solo: boolean | null;
                      showHeader: boolean | null;
                      orientation: VirtualConsoleSliderOrientation | null;
                      foregroundColor: string | null;
                      fontFamily: string | null;
                      fontSize: number | null;
                      fontWeight: number | null;
                      valueType: VirtualConsoleSliderValueType | null;
                      lowerLimit: number | null;
                      upperLimit: number | null;
                      buttonMode: VirtualConsoleButtonMode | null;
                      functionPublicIds: Array<string> | null;
                      midiEntryPublicId: string | null;
                      midiDeviceSerials: Array<string> | null;
                      bandCount: number | null;
                      stopRunningFunctions: boolean | null;
                      fadeMaxMs: number | null;
                      masterMode: VirtualConsoleMasterMode | null;
                      showPublicId: string | null;
                      children: Array<{
                        id: string;
                        type: VirtualConsoleControlType;
                        x: number;
                        y: number;
                        width: number;
                        height: number;
                        label: string;
                        backgroundColor: string;
                        borderWidth: number | null;
                        borderColor: string | null;
                        solo: boolean | null;
                        showHeader: boolean | null;
                        orientation: VirtualConsoleSliderOrientation | null;
                        foregroundColor: string | null;
                        fontFamily: string | null;
                        fontSize: number | null;
                        fontWeight: number | null;
                        valueType: VirtualConsoleSliderValueType | null;
                        lowerLimit: number | null;
                        upperLimit: number | null;
                        buttonMode: VirtualConsoleButtonMode | null;
                        functionPublicIds: Array<string> | null;
                        midiEntryPublicId: string | null;
                        midiDeviceSerials: Array<string> | null;
                        bandCount: number | null;
                        stopRunningFunctions: boolean | null;
                        fadeMaxMs: number | null;
                        masterMode: VirtualConsoleMasterMode | null;
                        showPublicId: string | null;
                        channelBindings: Array<{
                          projectFixturePublicId: string;
                          channelAssignmentPublicId: string;
                          channelNumber: number | null;
                          channelDefinitionPublicId: string | null;
                        }> | null;
                        feedback: {
                          off: { behavior: number; color: number };
                          on: { behavior: number; color: number };
                          monitor: { behavior: number; color: number } | null;
                        } | null;
                        audioBars: Array<{
                          mode: VirtualConsoleAudioBarMode;
                          minThreshold: number;
                          maxThreshold: number;
                          functionPublicId: string | null;
                          functionName: string | null;
                          channelBindings: Array<{
                            projectFixturePublicId: string;
                            channelAssignmentPublicId: string;
                            channelNumber: number | null;
                            channelDefinitionPublicId: string | null;
                          }> | null;
                        }> | null;
                        beatBar: {
                          minThreshold: number;
                          functionPublicId: string | null;
                          functionName: string | null;
                          timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                        } | null;
                        tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                      }> | null;
                      channelBindings: Array<{
                        projectFixturePublicId: string;
                        channelAssignmentPublicId: string;
                        channelNumber: number | null;
                        channelDefinitionPublicId: string | null;
                      }> | null;
                      feedback: {
                        off: { behavior: number; color: number };
                        on: { behavior: number; color: number };
                        monitor: { behavior: number; color: number } | null;
                      } | null;
                      audioBars: Array<{
                        mode: VirtualConsoleAudioBarMode;
                        minThreshold: number;
                        maxThreshold: number;
                        functionPublicId: string | null;
                        functionName: string | null;
                        channelBindings: Array<{
                          projectFixturePublicId: string;
                          channelAssignmentPublicId: string;
                          channelNumber: number | null;
                          channelDefinitionPublicId: string | null;
                        }> | null;
                      }> | null;
                      beatBar: {
                        minThreshold: number;
                        functionPublicId: string | null;
                        functionName: string | null;
                        timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                      } | null;
                      tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                    }> | null;
                    channelBindings: Array<{
                      projectFixturePublicId: string;
                      channelAssignmentPublicId: string;
                      channelNumber: number | null;
                      channelDefinitionPublicId: string | null;
                    }> | null;
                    feedback: {
                      off: { behavior: number; color: number };
                      on: { behavior: number; color: number };
                      monitor: { behavior: number; color: number } | null;
                    } | null;
                    audioBars: Array<{
                      mode: VirtualConsoleAudioBarMode;
                      minThreshold: number;
                      maxThreshold: number;
                      functionPublicId: string | null;
                      functionName: string | null;
                      channelBindings: Array<{
                        projectFixturePublicId: string;
                        channelAssignmentPublicId: string;
                        channelNumber: number | null;
                        channelDefinitionPublicId: string | null;
                      }> | null;
                    }> | null;
                    beatBar: {
                      minThreshold: number;
                      functionPublicId: string | null;
                      functionName: string | null;
                      timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                    } | null;
                    tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                  }> | null;
                  channelBindings: Array<{
                    projectFixturePublicId: string;
                    channelAssignmentPublicId: string;
                    channelNumber: number | null;
                    channelDefinitionPublicId: string | null;
                  }> | null;
                  feedback: {
                    off: { behavior: number; color: number };
                    on: { behavior: number; color: number };
                    monitor: { behavior: number; color: number } | null;
                  } | null;
                  audioBars: Array<{
                    mode: VirtualConsoleAudioBarMode;
                    minThreshold: number;
                    maxThreshold: number;
                    functionPublicId: string | null;
                    functionName: string | null;
                    channelBindings: Array<{
                      projectFixturePublicId: string;
                      channelAssignmentPublicId: string;
                      channelNumber: number | null;
                      channelDefinitionPublicId: string | null;
                    }> | null;
                  }> | null;
                  beatBar: {
                    minThreshold: number;
                    functionPublicId: string | null;
                    functionName: string | null;
                    timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                  } | null;
                  tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
                }> | null;
                channelBindings: Array<{
                  projectFixturePublicId: string;
                  channelAssignmentPublicId: string;
                  channelNumber: number | null;
                  channelDefinitionPublicId: string | null;
                }> | null;
                feedback: {
                  off: { behavior: number; color: number };
                  on: { behavior: number; color: number };
                  monitor: { behavior: number; color: number } | null;
                } | null;
                audioBars: Array<{
                  mode: VirtualConsoleAudioBarMode;
                  minThreshold: number;
                  maxThreshold: number;
                  functionPublicId: string | null;
                  functionName: string | null;
                  channelBindings: Array<{
                    projectFixturePublicId: string;
                    channelAssignmentPublicId: string;
                    channelNumber: number | null;
                    channelDefinitionPublicId: string | null;
                  }> | null;
                }> | null;
                beatBar: {
                  minThreshold: number;
                  functionPublicId: string | null;
                  functionName: string | null;
                  timing: { fadeIn: number; hold: number; fadeOut: number } | null;
                } | null;
                tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
              }> | null;
              channelBindings: Array<{
                projectFixturePublicId: string;
                channelAssignmentPublicId: string;
                channelNumber: number | null;
                channelDefinitionPublicId: string | null;
              }> | null;
              feedback: {
                off: { behavior: number; color: number };
                on: { behavior: number; color: number };
                monitor: { behavior: number; color: number } | null;
              } | null;
              audioBars: Array<{
                mode: VirtualConsoleAudioBarMode;
                minThreshold: number;
                maxThreshold: number;
                functionPublicId: string | null;
                functionName: string | null;
                channelBindings: Array<{
                  projectFixturePublicId: string;
                  channelAssignmentPublicId: string;
                  channelNumber: number | null;
                  channelDefinitionPublicId: string | null;
                }> | null;
              }> | null;
              beatBar: {
                minThreshold: number;
                functionPublicId: string | null;
                functionName: string | null;
                timing: { fadeIn: number; hold: number; fadeOut: number } | null;
              } | null;
              tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
            }> | null;
            channelBindings: Array<{
              projectFixturePublicId: string;
              channelAssignmentPublicId: string;
              channelNumber: number | null;
              channelDefinitionPublicId: string | null;
            }> | null;
            feedback: {
              off: { behavior: number; color: number };
              on: { behavior: number; color: number };
              monitor: { behavior: number; color: number } | null;
            } | null;
            audioBars: Array<{
              mode: VirtualConsoleAudioBarMode;
              minThreshold: number;
              maxThreshold: number;
              functionPublicId: string | null;
              functionName: string | null;
              channelBindings: Array<{
                projectFixturePublicId: string;
                channelAssignmentPublicId: string;
                channelNumber: number | null;
                channelDefinitionPublicId: string | null;
              }> | null;
            }> | null;
            beatBar: {
              minThreshold: number;
              functionPublicId: string | null;
              functionName: string | null;
              timing: { fadeIn: number; hold: number; fadeOut: number } | null;
            } | null;
            tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
          }> | null;
          channelBindings: Array<{
            projectFixturePublicId: string;
            channelAssignmentPublicId: string;
            channelNumber: number | null;
            channelDefinitionPublicId: string | null;
          }> | null;
          feedback: {
            off: { behavior: number; color: number };
            on: { behavior: number; color: number };
            monitor: { behavior: number; color: number } | null;
          } | null;
          audioBars: Array<{
            mode: VirtualConsoleAudioBarMode;
            minThreshold: number;
            maxThreshold: number;
            functionPublicId: string | null;
            functionName: string | null;
            channelBindings: Array<{
              projectFixturePublicId: string;
              channelAssignmentPublicId: string;
              channelNumber: number | null;
              channelDefinitionPublicId: string | null;
            }> | null;
          }> | null;
          beatBar: {
            minThreshold: number;
            functionPublicId: string | null;
            functionName: string | null;
            timing: { fadeIn: number; hold: number; fadeOut: number } | null;
          } | null;
          tapTiming: { fadeIn: number; hold: number; fadeOut: number } | null;
        }>;
      }>;
    };
    projectFixtures: Array<{
      publicId: string;
      startAddress: number;
      transform: Array<number>;
      createdAt: Date;
      updatedAt: Date;
      fixture: {
        publicId: string;
        name: string;
        model3dPath: string | null;
        beamAngle: number;
        fixtureVendor: { publicId: string; name: string };
      };
      channelMode: {
        publicId: string;
        name: string;
        fixtureChannelAssignments: Array<{
          publicId: string;
          channelNumber: number;
          fixtureChannelDefinition: {
            name: string;
            preset: FixtureChannelPreset;
            fixtureChannelRanges: Array<{ dmxStart: number; dmxEnd: number; description: string }>;
          };
        }>;
      };
    }>;
    project3dObjects: Array<{
      publicId: string;
      name: string;
      sizeX: number | null;
      sizeY: number | null;
      sizeZ: number | null;
      transform: Array<number>;
      createdAt: Date;
      updatedAt: Date;
      sceneObjectType: {
        publicId: string;
        name: string;
        geometryKind: SceneObjectGeometryKind;
        modelPath: string | null;
        isScalable: boolean;
        defaultSizeX: number;
        defaultSizeY: number;
        defaultSizeZ: number;
        createdAt: Date;
        updatedAt: Date;
      };
    }>;
    projectFunctions: Array<{
      publicId: string;
      name: string;
      type: ProjectFunctionType;
      sequence: {
        direction: SequenceDirection;
        runOrder: SequenceRunOrder;
        fixturePublicIds: Array<string> | null;
        stopFadeOut: number | null;
        steps: Array<{
          fadeIn: number;
          hold: number;
          fadeOut: number;
          dmxValues: Array<{ channel: number; value: number }>;
        }>;
      } | null;
      rgbMatrix: {
        width: number;
        height: number;
        cells: Array<string | null>;
        pattern: RgbMatrixPatternKind;
        colors: Array<string>;
        fadeIn: number;
        hold: number;
        direction: SequenceDirection;
        runOrder: SequenceRunOrder;
        stopFadeOut: number | null;
        alternate: { orientation: AlternateOrientation; align: AlternateAlign; blockSize: number; offset: number };
        gradient: { preset: GradientPreset; size: number; orientation: GradientOrientation };
      } | null;
    }>;
  } | null;
};

export type ProjectFunctionFieldsFragment = {
  publicId: string;
  name: string;
  type: ProjectFunctionType;
  sequence: {
    direction: SequenceDirection;
    runOrder: SequenceRunOrder;
    fixturePublicIds: Array<string> | null;
    stopFadeOut: number | null;
    steps: Array<{
      fadeIn: number;
      hold: number;
      fadeOut: number;
      dmxValues: Array<{ channel: number; value: number }>;
    }>;
  } | null;
  rgbMatrix: {
    width: number;
    height: number;
    cells: Array<string | null>;
    pattern: RgbMatrixPatternKind;
    colors: Array<string>;
    fadeIn: number;
    hold: number;
    direction: SequenceDirection;
    runOrder: SequenceRunOrder;
    stopFadeOut: number | null;
    alternate: { orientation: AlternateOrientation; align: AlternateAlign; blockSize: number; offset: number };
    gradient: { preset: GradientPreset; size: number; orientation: GradientOrientation };
  } | null;
};

export type RgbMatrixPreviewQueryVariables = Exact<{
  input: RgbMatrixLookInput;
}>;

export type RgbMatrixPreviewQuery = { rgbMatrixPreview: Array<Array<string>> };

export type CreateProjectMutationVariables = Exact<{
  name: string;
}>;

export type CreateProjectMutation = {
  createProject: {
    publicId: string;
    name: string;
    environmentType: ProjectEnvironmentType;
    roomWidth: number;
    roomLength: number;
    roomHeight: number;
    createdAt: Date;
    updatedAt: Date;
  };
};

export type UpdateProjectMutationVariables = Exact<{
  input: UpdateProjectInput;
}>;

export type UpdateProjectMutation = {
  updateProject: {
    publicId: string;
    name: string;
    environmentType: ProjectEnvironmentType;
    roomWidth: number;
    roomLength: number;
    roomHeight: number;
    createdAt: Date;
    updatedAt: Date;
  };
};

export type UpdateProjectVirtualConsoleMutationVariables = Exact<{
  input: UpdateProjectVirtualConsoleInput;
}>;

export type UpdateProjectVirtualConsoleMutation = {
  updateProjectVirtualConsole: {
    publicId: string;
    name: string;
    environmentType: ProjectEnvironmentType;
    roomWidth: number;
    roomLength: number;
    roomHeight: number;
    createdAt: Date;
    updatedAt: Date;
  };
};

export type DeleteProjectMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteProjectMutation = { deleteProject: { publicId: string; deleted: boolean } };

export type AddProjectFixtureMutationVariables = Exact<{
  input: AddProjectFixtureInput;
}>;

export type AddProjectFixtureMutation = {
  addProjectFixture: {
    publicId: string;
    startAddress: number;
    transform: Array<number>;
    createdAt: Date;
    updatedAt: Date;
    fixture: {
      publicId: string;
      name: string;
      model3dPath: string | null;
      beamAngle: number;
      fixtureVendor: { publicId: string; name: string };
    };
    channelMode: {
      publicId: string;
      name: string;
      fixtureChannelAssignments: Array<{
        publicId: string;
        channelNumber: number;
        fixtureChannelDefinition: {
          name: string;
          preset: FixtureChannelPreset;
          fixtureChannelRanges: Array<{ dmxStart: number; dmxEnd: number; description: string }>;
        };
      }>;
    };
  };
};

export type UpdateProjectFixtureMutationVariables = Exact<{
  input: UpdateProjectFixtureInput;
}>;

export type UpdateProjectFixtureMutation = {
  updateProjectFixture: {
    publicId: string;
    startAddress: number;
    transform: Array<number>;
    createdAt: Date;
    updatedAt: Date;
    fixture: {
      publicId: string;
      name: string;
      model3dPath: string | null;
      beamAngle: number;
      fixtureVendor: { publicId: string; name: string };
    };
    channelMode: {
      publicId: string;
      name: string;
      fixtureChannelAssignments: Array<{
        publicId: string;
        channelNumber: number;
        fixtureChannelDefinition: {
          name: string;
          preset: FixtureChannelPreset;
          fixtureChannelRanges: Array<{ dmxStart: number; dmxEnd: number; description: string }>;
        };
      }>;
    };
  };
};

export type DeleteProjectFixtureMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteProjectFixtureMutation = { deleteProjectFixture: { publicId: string; deleted: boolean } };

export type AddProject3dObjectMutationVariables = Exact<{
  input: AddProject3dObjectInput;
}>;

export type AddProject3dObjectMutation = {
  addProject3dObject: {
    publicId: string;
    name: string;
    sizeX: number | null;
    sizeY: number | null;
    sizeZ: number | null;
    transform: Array<number>;
    createdAt: Date;
    updatedAt: Date;
    sceneObjectType: {
      publicId: string;
      name: string;
      geometryKind: SceneObjectGeometryKind;
      modelPath: string | null;
      isScalable: boolean;
      defaultSizeX: number;
      defaultSizeY: number;
      defaultSizeZ: number;
      createdAt: Date;
      updatedAt: Date;
    };
  };
};

export type UpdateProject3dObjectMutationVariables = Exact<{
  input: UpdateProject3dObjectInput;
}>;

export type UpdateProject3dObjectMutation = {
  updateProject3dObject: {
    publicId: string;
    name: string;
    sizeX: number | null;
    sizeY: number | null;
    sizeZ: number | null;
    transform: Array<number>;
    createdAt: Date;
    updatedAt: Date;
    sceneObjectType: {
      publicId: string;
      name: string;
      geometryKind: SceneObjectGeometryKind;
      modelPath: string | null;
      isScalable: boolean;
      defaultSizeX: number;
      defaultSizeY: number;
      defaultSizeZ: number;
      createdAt: Date;
      updatedAt: Date;
    };
  };
};

export type DeleteProject3dObjectMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteProject3dObjectMutation = { deleteProject3dObject: { publicId: string; deleted: boolean } };

export type AddProjectFunctionMutationVariables = Exact<{
  input: AddProjectFunctionInput;
}>;

export type AddProjectFunctionMutation = {
  addProjectFunction: {
    publicId: string;
    name: string;
    type: ProjectFunctionType;
    sequence: {
      direction: SequenceDirection;
      runOrder: SequenceRunOrder;
      fixturePublicIds: Array<string> | null;
      stopFadeOut: number | null;
      steps: Array<{
        fadeIn: number;
        hold: number;
        fadeOut: number;
        dmxValues: Array<{ channel: number; value: number }>;
      }>;
    } | null;
    rgbMatrix: {
      width: number;
      height: number;
      cells: Array<string | null>;
      pattern: RgbMatrixPatternKind;
      colors: Array<string>;
      fadeIn: number;
      hold: number;
      direction: SequenceDirection;
      runOrder: SequenceRunOrder;
      stopFadeOut: number | null;
      alternate: { orientation: AlternateOrientation; align: AlternateAlign; blockSize: number; offset: number };
      gradient: { preset: GradientPreset; size: number; orientation: GradientOrientation };
    } | null;
  };
};

export type UpdateProjectFunctionMutationVariables = Exact<{
  input: UpdateProjectFunctionInput;
}>;

export type UpdateProjectFunctionMutation = {
  updateProjectFunction: {
    publicId: string;
    name: string;
    type: ProjectFunctionType;
    sequence: {
      direction: SequenceDirection;
      runOrder: SequenceRunOrder;
      fixturePublicIds: Array<string> | null;
      stopFadeOut: number | null;
      steps: Array<{
        fadeIn: number;
        hold: number;
        fadeOut: number;
        dmxValues: Array<{ channel: number; value: number }>;
      }>;
    } | null;
    rgbMatrix: {
      width: number;
      height: number;
      cells: Array<string | null>;
      pattern: RgbMatrixPatternKind;
      colors: Array<string>;
      fadeIn: number;
      hold: number;
      direction: SequenceDirection;
      runOrder: SequenceRunOrder;
      stopFadeOut: number | null;
      alternate: { orientation: AlternateOrientation; align: AlternateAlign; blockSize: number; offset: number };
      gradient: { preset: GradientPreset; size: number; orientation: GradientOrientation };
    } | null;
  };
};

export type DeleteProjectFunctionMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteProjectFunctionMutation = { deleteProjectFunction: { publicId: string; deleted: boolean } };

export type IoDeviceFieldsFragment = {
  kind: IoDeviceKind;
  name: string;
  manufacturer: string | null;
  serial: string | null;
  vendorId: string | null;
  productId: string | null;
  usbLocation: string | null;
  customName: string | null;
  midiMappingPublicId: string | null;
  audioChannels: number | null;
  maxInputChannels: number | null;
};

export type MidiAnimationFieldsFragment = {
  name: string;
  frameMs: number;
  frames: Array<Array<string>>;
  colors: Array<{ key: string; color: number; behavior: number }>;
  controllers: Array<{ name: string; x: number; y: number; pads: Array<Array<number | null> | null> }>;
};

export type GetProjectIoDevicesQueryVariables = Exact<{
  publicId: string;
}>;

export type GetProjectIoDevicesQuery = {
  project: {
    publicId: string;
    ioDevices: Array<{
      kind: IoDeviceKind;
      name: string;
      manufacturer: string | null;
      serial: string | null;
      vendorId: string | null;
      productId: string | null;
      usbLocation: string | null;
      customName: string | null;
      midiMappingPublicId: string | null;
      audioChannels: number | null;
      maxInputChannels: number | null;
    }>;
    midiAnimations: Array<{
      name: string;
      frameMs: number;
      frames: Array<Array<string>>;
      colors: Array<{ key: string; color: number; behavior: number }>;
      controllers: Array<{ name: string; x: number; y: number; pads: Array<Array<number | null> | null> }>;
    }>;
  } | null;
};

export type AvailableIoDevicesQueryVariables = Exact<{ [key: string]: never }>;

export type AvailableIoDevicesQuery = {
  availableIoDevices: Array<{
    kind: IoDeviceKind;
    name: string;
    manufacturer: string | null;
    serial: string | null;
    vendorId: string | null;
    productId: string | null;
    usbLocation: string | null;
    customName: string | null;
    midiMappingPublicId: string | null;
    audioChannels: number | null;
    maxInputChannels: number | null;
  }>;
};

export type ActiveIoDeviceStatesQueryVariables = Exact<{ [key: string]: never }>;

export type ActiveIoDeviceStatesQuery = {
  ioDevices: Array<{
    kind: IoDeviceKind;
    name: string;
    manufacturer: string | null;
    serial: string | null;
    vendorId: string | null;
    productId: string | null;
    usbLocation: string | null;
    midiMappingPublicId: string | null;
    status: IoDeviceStatus;
    handle: string | null;
  }>;
};

export type UpdateProjectIoDevicesMutationVariables = Exact<{
  input: UpdateProjectIoDevicesInput;
}>;

export type UpdateProjectIoDevicesMutation = {
  updateProjectIoDevices: {
    publicId: string;
    ioDevices: Array<{
      kind: IoDeviceKind;
      name: string;
      manufacturer: string | null;
      serial: string | null;
      vendorId: string | null;
      productId: string | null;
      usbLocation: string | null;
      customName: string | null;
      midiMappingPublicId: string | null;
      audioChannels: number | null;
      maxInputChannels: number | null;
    }>;
  };
};

export type UpdateProjectMidiAnimationsMutationVariables = Exact<{
  input: UpdateProjectMidiAnimationsInput;
}>;

export type UpdateProjectMidiAnimationsMutation = {
  updateProjectMidiAnimations: {
    publicId: string;
    midiAnimations: Array<{
      name: string;
      frameMs: number;
      frames: Array<Array<string>>;
      colors: Array<{ key: string; color: number; behavior: number }>;
      controllers: Array<{ name: string; x: number; y: number; pads: Array<Array<number | null> | null> }>;
    }>;
  };
};

export type ActivateProjectMutationVariables = Exact<{
  publicId: string;
}>;

export type ActivateProjectMutation = { activateProject: { publicId: string } };

export type ShowFieldsFragment = {
  publicId: string;
  name: string;
  durationMs: number;
  beatsMs: Array<number>;
  stopRunningFunctions: boolean;
  startFunctionPublicIds: Array<string>;
  endFunctionPublicIds: Array<string>;
  audioClips: Array<{
    publicId: string;
    fileName: string;
    startMs: number;
    durationMs: number;
    beatsMs: Array<number>;
    peaks: Array<number>;
  }>;
  lightTracks: Array<{
    id: string;
    name: string;
    clips: Array<{ id: string; functionPublicId: string; startMs: number; durationMs: number; followBeat: boolean }>;
  }>;
  cues: Array<{ id: string; name: string; ms: number }>;
};

export type GetShowsQueryVariables = Exact<{
  projectPublicId: string;
}>;

export type GetShowsQuery = {
  shows: Array<{
    publicId: string;
    name: string;
    durationMs: number;
    beatsMs: Array<number>;
    stopRunningFunctions: boolean;
    startFunctionPublicIds: Array<string>;
    endFunctionPublicIds: Array<string>;
    audioClips: Array<{
      publicId: string;
      fileName: string;
      startMs: number;
      durationMs: number;
      beatsMs: Array<number>;
      peaks: Array<number>;
    }>;
    lightTracks: Array<{
      id: string;
      name: string;
      clips: Array<{ id: string; functionPublicId: string; startMs: number; durationMs: number; followBeat: boolean }>;
    }>;
    cues: Array<{ id: string; name: string; ms: number }>;
  }>;
};

export type AddShowMutationVariables = Exact<{
  input: AddShowInput;
}>;

export type AddShowMutation = {
  addShow: {
    publicId: string;
    name: string;
    durationMs: number;
    beatsMs: Array<number>;
    stopRunningFunctions: boolean;
    startFunctionPublicIds: Array<string>;
    endFunctionPublicIds: Array<string>;
    audioClips: Array<{
      publicId: string;
      fileName: string;
      startMs: number;
      durationMs: number;
      beatsMs: Array<number>;
      peaks: Array<number>;
    }>;
    lightTracks: Array<{
      id: string;
      name: string;
      clips: Array<{ id: string; functionPublicId: string; startMs: number; durationMs: number; followBeat: boolean }>;
    }>;
    cues: Array<{ id: string; name: string; ms: number }>;
  };
};

export type UpdateShowMutationVariables = Exact<{
  input: UpdateShowInput;
}>;

export type UpdateShowMutation = {
  updateShow: {
    publicId: string;
    name: string;
    durationMs: number;
    beatsMs: Array<number>;
    stopRunningFunctions: boolean;
    startFunctionPublicIds: Array<string>;
    endFunctionPublicIds: Array<string>;
    audioClips: Array<{
      publicId: string;
      fileName: string;
      startMs: number;
      durationMs: number;
      beatsMs: Array<number>;
      peaks: Array<number>;
    }>;
    lightTracks: Array<{
      id: string;
      name: string;
      clips: Array<{ id: string; functionPublicId: string; startMs: number; durationMs: number; followBeat: boolean }>;
    }>;
    cues: Array<{ id: string; name: string; ms: number }>;
  };
};

export type DeleteShowMutationVariables = Exact<{
  publicId: string;
}>;

export type DeleteShowMutation = { deleteShow: { publicId: string; deleted: boolean } };

export const FixtureChannelRangeFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FixtureChannelRangeFieldsFragment, unknown>;
export const FixtureChannelDefinitionFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FixtureChannelDefinitionFieldsFragment, unknown>;
export const FixtureChannelAssignmentFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FixtureChannelAssignmentFieldsFragment, unknown>;
export const FixtureChannelModeFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FixtureChannelModeFieldsFragment, unknown>;
export const VendorFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<VendorFieldsFragment, unknown>;
export const FixtureFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'length' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinitions' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelModes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelModeFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendor' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FixtureFieldsFragment, unknown>;
export const MidiLedOptionFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MidiLedOptionFieldsFragment, unknown>;
export const MidiLedPaletteFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MidiLedPaletteFieldsFragment, unknown>;
export const MidiMappingEntryFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MidiMappingEntryFieldsFragment, unknown>;
export const MidiMappingFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MidiMappingFieldsFragment, unknown>;
export const ProjectFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'environmentType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomLength' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomHeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ProjectFieldsFragment, unknown>;
export const VirtualConsoleControlFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleControlDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'x' } },
          { kind: 'Field', name: { kind: 'Name', value: 'y' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'label' } },
          { kind: 'Field', name: { kind: 'Name', value: 'backgroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'solo' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showHeader' } },
          { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'foregroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontFamily' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontSize' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontWeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'valueType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lowerLimit' } },
          { kind: 'Field', name: { kind: 'Name', value: 'upperLimit' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelBindings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'buttonMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'functionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiEntryPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiDeviceSerials' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'bandCount' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioBars' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'mode' } },
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'maxThreshold' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'channelBindings' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'beatBar' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'timing' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tapTiming' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'fadeMaxMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'masterMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showPublicId' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<VirtualConsoleControlFieldsFragment, unknown>;
export const VirtualConsoleFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'schemaVersion' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snap' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'pages' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'controls' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleControlFields' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'children' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleControlFields' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'children' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'FragmentSpread',
                                    name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'children' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'FragmentSpread',
                                          name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'children' },
                                          selectionSet: {
                                            kind: 'SelectionSet',
                                            selections: [
                                              {
                                                kind: 'FragmentSpread',
                                                name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                              },
                                              {
                                                kind: 'Field',
                                                name: { kind: 'Name', value: 'children' },
                                                selectionSet: {
                                                  kind: 'SelectionSet',
                                                  selections: [
                                                    {
                                                      kind: 'FragmentSpread',
                                                      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                                    },
                                                    {
                                                      kind: 'Field',
                                                      name: { kind: 'Name', value: 'children' },
                                                      selectionSet: {
                                                        kind: 'SelectionSet',
                                                        selections: [
                                                          {
                                                            kind: 'FragmentSpread',
                                                            name: {
                                                              kind: 'Name',
                                                              value: 'VirtualConsoleControlFields',
                                                            },
                                                          },
                                                          {
                                                            kind: 'Field',
                                                            name: { kind: 'Name', value: 'children' },
                                                            selectionSet: {
                                                              kind: 'SelectionSet',
                                                              selections: [
                                                                {
                                                                  kind: 'FragmentSpread',
                                                                  name: {
                                                                    kind: 'Name',
                                                                    value: 'VirtualConsoleControlFields',
                                                                  },
                                                                },
                                                              ],
                                                            },
                                                          },
                                                        ],
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleControlDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'x' } },
          { kind: 'Field', name: { kind: 'Name', value: 'y' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'label' } },
          { kind: 'Field', name: { kind: 'Name', value: 'backgroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'solo' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showHeader' } },
          { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'foregroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontFamily' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontSize' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontWeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'valueType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lowerLimit' } },
          { kind: 'Field', name: { kind: 'Name', value: 'upperLimit' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelBindings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'buttonMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'functionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiEntryPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiDeviceSerials' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'bandCount' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioBars' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'mode' } },
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'maxThreshold' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'channelBindings' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'beatBar' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'timing' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tapTiming' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'fadeMaxMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'masterMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showPublicId' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<VirtualConsoleFieldsFragment, unknown>;
export const ProjectFixtureFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startAddress' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixture' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureVendor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelMode' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelAssignments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'fixtureChannelDefinition' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'fixtureChannelRanges' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ProjectFixtureFieldsFragment, unknown>;
export const Project3dObjectFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'Project3dObjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Project3dObjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeX' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeY' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeZ' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sceneObjectType' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'geometryKind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'modelPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isScalable' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeX' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeY' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeZ' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<Project3dObjectFieldsFragment, unknown>;
export const ProjectFunctionFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFunctionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFunctionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sequence' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fixturePublicIds' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'steps' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'dmxValues' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'value' } },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'rgbMatrix' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'width' } },
                { kind: 'Field', name: { kind: 'Name', value: 'height' } },
                { kind: 'Field', name: { kind: 'Name', value: 'cells' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pattern' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'alternate' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'align' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'blockSize' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'offset' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'gradient' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'size' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'colors' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ProjectFunctionFieldsFragment, unknown>;
export const IoDeviceFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'IoDeviceFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'IoDeviceDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'manufacturer' } },
          { kind: 'Field', name: { kind: 'Name', value: 'serial' } },
          { kind: 'Field', name: { kind: 'Name', value: 'vendorId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'productId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'usbLocation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'customName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiMappingPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'audioChannels' } },
          { kind: 'Field', name: { kind: 'Name', value: 'maxInputChannels' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<IoDeviceFieldsFragment, unknown>;
export const MidiAnimationFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiAnimationFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiAnimationDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frameMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'key' } },
                { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'controllers' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'x' } },
                { kind: 'Field', name: { kind: 'Name', value: 'y' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pads' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'frames' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MidiAnimationFieldsFragment, unknown>;
export const ShowFieldsFragmentDoc = {
  kind: 'Document',
  definitions: [
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ShowFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ShowDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioClips' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fileName' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'peaks' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'lightTracks' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'clips' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'followBeat' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'cues' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'ms' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startFunctionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'endFunctionPublicIds' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ShowFieldsFragment, unknown>;
export const GetFixturesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetFixtures' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtures' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'length' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinitions' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelModes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelModeFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendor' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetFixturesQuery, GetFixturesQueryVariables>;
export const GetFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'length' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinitions' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelModes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelModeFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendor' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetFixtureQuery, GetFixtureQueryVariables>;
export const UpdateFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateFixtureInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateFixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'length' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinitions' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelModes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelModeFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendor' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateFixtureMutation, UpdateFixtureMutationVariables>;
export const CreateFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'CreateFixtureInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createFixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'length' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinitions' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelModes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelModeFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendor' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CreateFixtureMutation, CreateFixtureMutationVariables>;
export const DeleteFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteFixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteFixtureMutation, DeleteFixtureMutationVariables>;
export const ExportFixturesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'ExportFixtures' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'exportFixtures' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'schemaVersion' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'vendors' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtures' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'width' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'length' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'height' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'vendor' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                          ],
                        },
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'channelDefinitions' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'ranges' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                                ],
                              },
                            },
                          ],
                        },
                      },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'channelModes' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'assignments' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ExportFixturesQuery, ExportFixturesQueryVariables>;
export const ImportFixturesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ImportFixtures' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'document' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ImportFixturesInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'importFixtures' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'document' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'document' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'importedCount' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtures' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelRangeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelRangeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
          { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
          { kind: 'Field', name: { kind: 'Name', value: 'description' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelDefinitionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelRanges' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelAssignmentDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinition' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'order' } },
                { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelRanges' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelRangeFields' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureChannelModeFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureChannelModeDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'order' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelAssignments' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelAssignmentFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'FixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'weight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'length' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picturePath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'picture2dPath' } },
          { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelDefinitions' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelDefinitionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureChannelModes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'FixtureChannelModeFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendor' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ImportFixturesMutation, ImportFixturesMutationVariables>;
export const GetFixtureVendorsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetFixtureVendors' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixtureVendors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetFixtureVendorsQuery, GetFixtureVendorsQueryVariables>;
export const DeleteFixtureVendorDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteFixtureVendor' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteFixtureVendor' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteFixtureVendorMutation, DeleteFixtureVendorMutationVariables>;
export const CreateFixtureVendorDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateFixtureVendor' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'name' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createFixtureVendor' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'ObjectValue',
                  fields: [
                    {
                      kind: 'ObjectField',
                      name: { kind: 'Name', value: 'name' },
                      value: { kind: 'Variable', name: { kind: 'Name', value: 'name' } },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VendorFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VendorFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'FixtureVendorDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CreateFixtureVendorMutation, CreateFixtureVendorMutationVariables>;
export const GetMidiMappingsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetMidiMappings' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'midiMappings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetMidiMappingsQuery, GetMidiMappingsQueryVariables>;
export const GetMidiMappingDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetMidiMapping' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'midiMapping' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetMidiMappingQuery, GetMidiMappingQueryVariables>;
export const CreateMidiMappingDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateMidiMapping' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'name' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createMidiMapping' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'ObjectValue',
                  fields: [
                    {
                      kind: 'ObjectField',
                      name: { kind: 'Name', value: 'name' },
                      value: { kind: 'Variable', name: { kind: 'Name', value: 'name' } },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CreateMidiMappingMutation, CreateMidiMappingMutationVariables>;
export const UpdateMidiMappingDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateMidiMapping' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateMidiMappingInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateMidiMapping' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateMidiMappingMutation, UpdateMidiMappingMutationVariables>;
export const DeleteMidiMappingDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteMidiMapping' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteMidiMapping' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteMidiMappingMutation, DeleteMidiMappingMutationVariables>;
export const AddMidiMappingEntryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddMidiMappingEntry' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'AddMidiMappingEntryInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addMidiMappingEntry' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddMidiMappingEntryMutation, AddMidiMappingEntryMutationVariables>;
export const UpdateMidiMappingEntryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateMidiMappingEntry' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateMidiMappingEntryInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateMidiMappingEntry' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateMidiMappingEntryMutation, UpdateMidiMappingEntryMutationVariables>;
export const DeleteMidiMappingEntryDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteMidiMappingEntry' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteMidiMappingEntry' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteMidiMappingEntryMutation, DeleteMidiMappingEntryMutationVariables>;
export const ExportMidiMappingsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'ExportMidiMappings' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'exportMidiMappings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'schemaVersion' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'mappings' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ExportMidiMappingsQuery, ExportMidiMappingsQueryVariables>;
export const ImportMidiMappingsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ImportMidiMappings' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'document' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'ImportMidiMappingsInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'importMidiMappings' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'document' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'document' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'importedCount' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'mappings' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedOptionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedOptionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'value' } },
          { kind: 'Field', name: { kind: 'Name', value: 'hex' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiLedPaletteFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiLedPaletteDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'behaviors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedOptionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingEntryFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingEntryDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'controlType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'messageType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
          { kind: 'Field', name: { kind: 'Name', value: 'number' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'ledType' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiMappingFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiMappingDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ledPalettes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'rgb' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'single' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiLedPaletteFields' } }],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'entries' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiMappingEntryFields' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ImportMidiMappingsMutation, ImportMidiMappingsMutationVariables>;
export const GetSceneObjectTypesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetSceneObjectTypes' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sceneObjectTypes' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'geometryKind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'modelPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isScalable' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeX' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeY' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeZ' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetSceneObjectTypesQuery, GetSceneObjectTypesQueryVariables>;
export const GetProjectsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetProjects' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'projects' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'environmentType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomLength' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomHeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetProjectsQuery, GetProjectsQueryVariables>;
export const GetProjectVirtualConsoleDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetProjectVirtualConsole' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'projectVirtualConsole' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleControlDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'x' } },
          { kind: 'Field', name: { kind: 'Name', value: 'y' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'label' } },
          { kind: 'Field', name: { kind: 'Name', value: 'backgroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'solo' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showHeader' } },
          { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'foregroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontFamily' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontSize' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontWeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'valueType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lowerLimit' } },
          { kind: 'Field', name: { kind: 'Name', value: 'upperLimit' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelBindings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'buttonMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'functionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiEntryPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiDeviceSerials' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'bandCount' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioBars' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'mode' } },
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'maxThreshold' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'channelBindings' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'beatBar' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'timing' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tapTiming' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'fadeMaxMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'masterMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showPublicId' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'schemaVersion' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snap' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'pages' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'controls' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleControlFields' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'children' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleControlFields' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'children' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'FragmentSpread',
                                    name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'children' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'FragmentSpread',
                                          name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'children' },
                                          selectionSet: {
                                            kind: 'SelectionSet',
                                            selections: [
                                              {
                                                kind: 'FragmentSpread',
                                                name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                              },
                                              {
                                                kind: 'Field',
                                                name: { kind: 'Name', value: 'children' },
                                                selectionSet: {
                                                  kind: 'SelectionSet',
                                                  selections: [
                                                    {
                                                      kind: 'FragmentSpread',
                                                      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                                    },
                                                    {
                                                      kind: 'Field',
                                                      name: { kind: 'Name', value: 'children' },
                                                      selectionSet: {
                                                        kind: 'SelectionSet',
                                                        selections: [
                                                          {
                                                            kind: 'FragmentSpread',
                                                            name: {
                                                              kind: 'Name',
                                                              value: 'VirtualConsoleControlFields',
                                                            },
                                                          },
                                                          {
                                                            kind: 'Field',
                                                            name: { kind: 'Name', value: 'children' },
                                                            selectionSet: {
                                                              kind: 'SelectionSet',
                                                              selections: [
                                                                {
                                                                  kind: 'FragmentSpread',
                                                                  name: {
                                                                    kind: 'Name',
                                                                    value: 'VirtualConsoleControlFields',
                                                                  },
                                                                },
                                                              ],
                                                            },
                                                          },
                                                        ],
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetProjectVirtualConsoleQuery, GetProjectVirtualConsoleQueryVariables>;
export const GetProjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetProject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'project' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFields' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'virtualConsole' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'projectFixtures' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFixtureFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'project3dObjects' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'Project3dObjectFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'projectFunctions' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFunctionFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleControlDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'id' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          { kind: 'Field', name: { kind: 'Name', value: 'x' } },
          { kind: 'Field', name: { kind: 'Name', value: 'y' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'label' } },
          { kind: 'Field', name: { kind: 'Name', value: 'backgroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'borderColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'solo' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showHeader' } },
          { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'foregroundColor' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontFamily' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontSize' } },
          { kind: 'Field', name: { kind: 'Name', value: 'fontWeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'valueType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'lowerLimit' } },
          { kind: 'Field', name: { kind: 'Name', value: 'upperLimit' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelBindings' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'buttonMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'functionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiEntryPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiDeviceSerials' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'feedback' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'off' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'on' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'monitor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'bandCount' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioBars' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'mode' } },
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'maxThreshold' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'channelBindings' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'projectFixturePublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelAssignmentPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelDefinitionPublicId' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'beatBar' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'minThreshold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'functionName' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'timing' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'tapTiming' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'fadeMaxMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'masterMode' } },
          { kind: 'Field', name: { kind: 'Name', value: 'showPublicId' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'environmentType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomLength' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomHeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'VirtualConsoleFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'VirtualConsoleDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'schemaVersion' } },
          { kind: 'Field', name: { kind: 'Name', value: 'width' } },
          { kind: 'Field', name: { kind: 'Name', value: 'height' } },
          { kind: 'Field', name: { kind: 'Name', value: 'snap' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'pages' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'controls' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleControlFields' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'children' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'FragmentSpread', name: { kind: 'Name', value: 'VirtualConsoleControlFields' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'children' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  {
                                    kind: 'FragmentSpread',
                                    name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                  },
                                  {
                                    kind: 'Field',
                                    name: { kind: 'Name', value: 'children' },
                                    selectionSet: {
                                      kind: 'SelectionSet',
                                      selections: [
                                        {
                                          kind: 'FragmentSpread',
                                          name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                        },
                                        {
                                          kind: 'Field',
                                          name: { kind: 'Name', value: 'children' },
                                          selectionSet: {
                                            kind: 'SelectionSet',
                                            selections: [
                                              {
                                                kind: 'FragmentSpread',
                                                name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                              },
                                              {
                                                kind: 'Field',
                                                name: { kind: 'Name', value: 'children' },
                                                selectionSet: {
                                                  kind: 'SelectionSet',
                                                  selections: [
                                                    {
                                                      kind: 'FragmentSpread',
                                                      name: { kind: 'Name', value: 'VirtualConsoleControlFields' },
                                                    },
                                                    {
                                                      kind: 'Field',
                                                      name: { kind: 'Name', value: 'children' },
                                                      selectionSet: {
                                                        kind: 'SelectionSet',
                                                        selections: [
                                                          {
                                                            kind: 'FragmentSpread',
                                                            name: {
                                                              kind: 'Name',
                                                              value: 'VirtualConsoleControlFields',
                                                            },
                                                          },
                                                          {
                                                            kind: 'Field',
                                                            name: { kind: 'Name', value: 'children' },
                                                            selectionSet: {
                                                              kind: 'SelectionSet',
                                                              selections: [
                                                                {
                                                                  kind: 'FragmentSpread',
                                                                  name: {
                                                                    kind: 'Name',
                                                                    value: 'VirtualConsoleControlFields',
                                                                  },
                                                                },
                                                              ],
                                                            },
                                                          },
                                                        ],
                                                      },
                                                    },
                                                  ],
                                                },
                                              },
                                            ],
                                          },
                                        },
                                      ],
                                    },
                                  },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startAddress' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixture' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureVendor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelMode' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelAssignments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'fixtureChannelDefinition' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'fixtureChannelRanges' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'Project3dObjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Project3dObjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeX' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeY' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeZ' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sceneObjectType' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'geometryKind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'modelPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isScalable' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeX' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeY' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeZ' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFunctionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFunctionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sequence' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fixturePublicIds' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'steps' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'dmxValues' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'value' } },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'rgbMatrix' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'width' } },
                { kind: 'Field', name: { kind: 'Name', value: 'height' } },
                { kind: 'Field', name: { kind: 'Name', value: 'cells' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pattern' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'alternate' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'align' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'blockSize' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'offset' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'gradient' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'size' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'colors' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetProjectQuery, GetProjectQueryVariables>;
export const RgbMatrixPreviewDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'RgbMatrixPreview' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'RgbMatrixLookInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'rgbMatrixPreview' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<RgbMatrixPreviewQuery, RgbMatrixPreviewQueryVariables>;
export const CreateProjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'CreateProject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'name' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'createProject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: {
                  kind: 'ObjectValue',
                  fields: [
                    {
                      kind: 'ObjectField',
                      name: { kind: 'Name', value: 'name' },
                      value: { kind: 'Variable', name: { kind: 'Name', value: 'name' } },
                    },
                  ],
                },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'environmentType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomLength' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomHeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CreateProjectMutation, CreateProjectMutationVariables>;
export const UpdateProjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProjectInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'environmentType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomLength' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomHeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProjectMutation, UpdateProjectMutationVariables>;
export const UpdateProjectVirtualConsoleDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProjectVirtualConsole' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProjectVirtualConsoleInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProjectVirtualConsole' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'environmentType' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomWidth' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomLength' } },
          { kind: 'Field', name: { kind: 'Name', value: 'roomHeight' } },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProjectVirtualConsoleMutation, UpdateProjectVirtualConsoleMutationVariables>;
export const DeleteProjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteProject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteProject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteProjectMutation, DeleteProjectMutationVariables>;
export const AddProjectFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddProjectFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'AddProjectFixtureInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addProjectFixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFixtureFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startAddress' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixture' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureVendor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelMode' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelAssignments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'fixtureChannelDefinition' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'fixtureChannelRanges' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddProjectFixtureMutation, AddProjectFixtureMutationVariables>;
export const UpdateProjectFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProjectFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProjectFixtureInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProjectFixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFixtureFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFixtureFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFixtureDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startAddress' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'fixture' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'model3dPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beamAngle' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureVendor' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'channelMode' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'fixtureChannelAssignments' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'channelNumber' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'fixtureChannelDefinition' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                            {
                              kind: 'Field',
                              name: { kind: 'Name', value: 'fixtureChannelRanges' },
                              selectionSet: {
                                kind: 'SelectionSet',
                                selections: [
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxStart' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'dmxEnd' } },
                                  { kind: 'Field', name: { kind: 'Name', value: 'description' } },
                                ],
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProjectFixtureMutation, UpdateProjectFixtureMutationVariables>;
export const DeleteProjectFixtureDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteProjectFixture' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteProjectFixture' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteProjectFixtureMutation, DeleteProjectFixtureMutationVariables>;
export const AddProject3dObjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddProject3dObject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'AddProject3dObjectInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addProject3dObject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'Project3dObjectFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'Project3dObjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Project3dObjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeX' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeY' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeZ' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sceneObjectType' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'geometryKind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'modelPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isScalable' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeX' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeY' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeZ' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddProject3dObjectMutation, AddProject3dObjectMutationVariables>;
export const UpdateProject3dObjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProject3dObject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProject3dObjectInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProject3dObject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'Project3dObjectFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'Project3dObjectFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'Project3dObjectDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeX' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeY' } },
          { kind: 'Field', name: { kind: 'Name', value: 'sizeZ' } },
          { kind: 'Field', name: { kind: 'Name', value: 'transform' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sceneObjectType' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'geometryKind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'modelPath' } },
                { kind: 'Field', name: { kind: 'Name', value: 'isScalable' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeX' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeY' } },
                { kind: 'Field', name: { kind: 'Name', value: 'defaultSizeZ' } },
                { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
                { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'createdAt' } },
          { kind: 'Field', name: { kind: 'Name', value: 'updatedAt' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProject3dObjectMutation, UpdateProject3dObjectMutationVariables>;
export const DeleteProject3dObjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteProject3dObject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteProject3dObject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteProject3dObjectMutation, DeleteProject3dObjectMutationVariables>;
export const AddProjectFunctionDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddProjectFunction' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'AddProjectFunctionInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addProjectFunction' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFunctionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFunctionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFunctionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sequence' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fixturePublicIds' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'steps' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'dmxValues' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'value' } },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'rgbMatrix' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'width' } },
                { kind: 'Field', name: { kind: 'Name', value: 'height' } },
                { kind: 'Field', name: { kind: 'Name', value: 'cells' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pattern' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'alternate' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'align' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'blockSize' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'offset' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'gradient' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'size' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'colors' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddProjectFunctionMutation, AddProjectFunctionMutationVariables>;
export const UpdateProjectFunctionDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProjectFunction' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProjectFunctionInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProjectFunction' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ProjectFunctionFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ProjectFunctionFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ProjectFunctionDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'type' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'sequence' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fixturePublicIds' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'steps' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'fadeOut' } },
                      {
                        kind: 'Field',
                        name: { kind: 'Name', value: 'dmxValues' },
                        selectionSet: {
                          kind: 'SelectionSet',
                          selections: [
                            { kind: 'Field', name: { kind: 'Name', value: 'channel' } },
                            { kind: 'Field', name: { kind: 'Name', value: 'value' } },
                          ],
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'rgbMatrix' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'width' } },
                { kind: 'Field', name: { kind: 'Name', value: 'height' } },
                { kind: 'Field', name: { kind: 'Name', value: 'cells' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pattern' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'alternate' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'align' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'blockSize' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'offset' } },
                    ],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'gradient' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'preset' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'size' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'orientation' } },
                    ],
                  },
                },
                { kind: 'Field', name: { kind: 'Name', value: 'colors' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fadeIn' } },
                { kind: 'Field', name: { kind: 'Name', value: 'hold' } },
                { kind: 'Field', name: { kind: 'Name', value: 'direction' } },
                { kind: 'Field', name: { kind: 'Name', value: 'runOrder' } },
                { kind: 'Field', name: { kind: 'Name', value: 'stopFadeOut' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProjectFunctionMutation, UpdateProjectFunctionMutationVariables>;
export const DeleteProjectFunctionDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteProjectFunction' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteProjectFunction' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteProjectFunctionMutation, DeleteProjectFunctionMutationVariables>;
export const GetProjectIoDevicesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetProjectIoDevices' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'project' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ioDevices' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'IoDeviceFields' } }],
                  },
                },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'midiAnimations' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiAnimationFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'IoDeviceFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'IoDeviceDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'manufacturer' } },
          { kind: 'Field', name: { kind: 'Name', value: 'serial' } },
          { kind: 'Field', name: { kind: 'Name', value: 'vendorId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'productId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'usbLocation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'customName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiMappingPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'audioChannels' } },
          { kind: 'Field', name: { kind: 'Name', value: 'maxInputChannels' } },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiAnimationFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiAnimationDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frameMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'key' } },
                { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'controllers' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'x' } },
                { kind: 'Field', name: { kind: 'Name', value: 'y' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pads' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'frames' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetProjectIoDevicesQuery, GetProjectIoDevicesQueryVariables>;
export const AvailableIoDevicesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'AvailableIoDevices' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'availableIoDevices' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'IoDeviceFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'IoDeviceFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'IoDeviceDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'manufacturer' } },
          { kind: 'Field', name: { kind: 'Name', value: 'serial' } },
          { kind: 'Field', name: { kind: 'Name', value: 'vendorId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'productId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'usbLocation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'customName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiMappingPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'audioChannels' } },
          { kind: 'Field', name: { kind: 'Name', value: 'maxInputChannels' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AvailableIoDevicesQuery, AvailableIoDevicesQueryVariables>;
export const ActiveIoDeviceStatesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'ActiveIoDeviceStates' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'ioDevices' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'manufacturer' } },
                { kind: 'Field', name: { kind: 'Name', value: 'serial' } },
                { kind: 'Field', name: { kind: 'Name', value: 'vendorId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'productId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'usbLocation' } },
                { kind: 'Field', name: { kind: 'Name', value: 'midiMappingPublicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'status' } },
                { kind: 'Field', name: { kind: 'Name', value: 'handle' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ActiveIoDeviceStatesQuery, ActiveIoDeviceStatesQueryVariables>;
export const UpdateProjectIoDevicesDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProjectIoDevices' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProjectIoDevicesInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProjectIoDevices' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'ioDevices' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'IoDeviceFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'IoDeviceFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'IoDeviceDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'kind' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'manufacturer' } },
          { kind: 'Field', name: { kind: 'Name', value: 'serial' } },
          { kind: 'Field', name: { kind: 'Name', value: 'vendorId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'productId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'usbLocation' } },
          { kind: 'Field', name: { kind: 'Name', value: 'customName' } },
          { kind: 'Field', name: { kind: 'Name', value: 'midiMappingPublicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'audioChannels' } },
          { kind: 'Field', name: { kind: 'Name', value: 'maxInputChannels' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProjectIoDevicesMutation, UpdateProjectIoDevicesMutationVariables>;
export const UpdateProjectMidiAnimationsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateProjectMidiAnimations' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateProjectMidiAnimationsInput' } },
          },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateProjectMidiAnimations' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'midiAnimations' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'MidiAnimationFields' } }],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'MidiAnimationFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'MidiAnimationDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'frameMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'colors' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'key' } },
                { kind: 'Field', name: { kind: 'Name', value: 'color' } },
                { kind: 'Field', name: { kind: 'Name', value: 'behavior' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'controllers' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'x' } },
                { kind: 'Field', name: { kind: 'Name', value: 'y' } },
                { kind: 'Field', name: { kind: 'Name', value: 'pads' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'frames' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateProjectMidiAnimationsMutation, UpdateProjectMidiAnimationsMutationVariables>;
export const ActivateProjectDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'ActivateProject' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'activateProject' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'Field', name: { kind: 'Name', value: 'publicId' } }],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ActivateProjectMutation, ActivateProjectMutationVariables>;
export const GetShowsDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'GetShows' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'projectPublicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'shows' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'projectPublicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'projectPublicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ShowFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ShowFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ShowDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioClips' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fileName' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'peaks' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'lightTracks' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'clips' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'followBeat' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'cues' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'ms' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startFunctionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'endFunctionPublicIds' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<GetShowsQuery, GetShowsQueryVariables>;
export const AddShowDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'AddShow' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'AddShowInput' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'addShow' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ShowFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ShowFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ShowDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioClips' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fileName' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'peaks' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'lightTracks' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'clips' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'followBeat' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'cues' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'ms' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startFunctionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'endFunctionPublicIds' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AddShowMutation, AddShowMutationVariables>;
export const UpdateShowDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'UpdateShow' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UpdateShowInput' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'updateShow' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'input' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'input' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [{ kind: 'FragmentSpread', name: { kind: 'Name', value: 'ShowFields' } }],
            },
          },
        ],
      },
    },
    {
      kind: 'FragmentDefinition',
      name: { kind: 'Name', value: 'ShowFields' },
      typeCondition: { kind: 'NamedType', name: { kind: 'Name', value: 'ShowDto' } },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
          { kind: 'Field', name: { kind: 'Name', value: 'name' } },
          { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
          { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'audioClips' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'fileName' } },
                { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'beatsMs' } },
                { kind: 'Field', name: { kind: 'Name', value: 'peaks' } },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'lightTracks' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                {
                  kind: 'Field',
                  name: { kind: 'Name', value: 'clips' },
                  selectionSet: {
                    kind: 'SelectionSet',
                    selections: [
                      { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'functionPublicId' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'startMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'durationMs' } },
                      { kind: 'Field', name: { kind: 'Name', value: 'followBeat' } },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'cues' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'name' } },
                { kind: 'Field', name: { kind: 'Name', value: 'ms' } },
              ],
            },
          },
          { kind: 'Field', name: { kind: 'Name', value: 'stopRunningFunctions' } },
          { kind: 'Field', name: { kind: 'Name', value: 'startFunctionPublicIds' } },
          { kind: 'Field', name: { kind: 'Name', value: 'endFunctionPublicIds' } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<UpdateShowMutation, UpdateShowMutationVariables>;
export const DeleteShowDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'mutation',
      name: { kind: 'Name', value: 'DeleteShow' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
          type: { kind: 'NonNullType', type: { kind: 'NamedType', name: { kind: 'Name', value: 'UUID' } } },
        },
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'deleteShow' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'publicId' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'publicId' } },
              },
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'publicId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'deleted' } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DeleteShowMutation, DeleteShowMutationVariables>;
