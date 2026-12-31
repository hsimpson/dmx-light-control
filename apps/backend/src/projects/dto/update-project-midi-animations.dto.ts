import { MidiAnimationInput, UniqueMidiAnimationNames } from '@/projects/dto/midi-animation.dto';
import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsUUID, ValidateNested } from 'class-validator';
import { GraphQLUUID } from 'graphql-scalars';

export const PROJECT_MIDI_ANIMATIONS_MAX = 64;

@InputType()
export class UpdateProjectMidiAnimationsInput {
  @Field(() => GraphQLUUID, { description: 'The public ID of the project' })
  @IsUUID('4')
  public publicId: string;

  @Field(() => [MidiAnimationInput], { description: 'The complete list of LED animations of the project' })
  @ArrayMaxSize(PROJECT_MIDI_ANIMATIONS_MAX)
  @UniqueMidiAnimationNames()
  @ValidateNested({ each: true })
  @Type(() => MidiAnimationInput)
  public midiAnimations: MidiAnimationInput[];
}
