import { fireEvent, render } from '@testing-library/react-native';
import AudioPlayer from '@/components/AudioPlayer';
import * as Speech from 'expo-speech';

describe('AudioPlayer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when there is no text to speak', async () => {
    const { queryByRole } = await render(<AudioPlayer text={null} label="Hear it" />);
    expect(queryByRole('button')).toBeNull();
  });

  it('defaults to the label and speaks the text on press', async () => {
    const { getByText } = await render(<AudioPlayer text="Om" label="Hear the mantra" />);
    expect(getByText('Hear the mantra')).toBeTruthy();

    fireEvent.press(getByText('Hear the mantra'));
    expect(Speech.speak).toHaveBeenCalledTimes(1);
    const [spokenText, options] = (Speech.speak as jest.Mock).mock.calls[0];
    expect(spokenText).toBe('Om');
    expect(options.onDone).toBeDefined();
  });

  it('speaks Devanagari through a Hindi-language voice', async () => {
    const { getByText } = await render(<AudioPlayer text="कर्मण्येवाधिकारस्ते" label="Hear" />);
    fireEvent.press(getByText('Hear'));
    const [, options] = (Speech.speak as jest.Mock).mock.calls[0];
    expect(options.language).toBe('hi-IN');
  });

  it('stops current speech when pressed while speaking', async () => {
    const { getByText, findByText } = await render(<AudioPlayer text="Om" label="Hear" labelActive="Stop speech" />);
    fireEvent.press(getByText('Hear'));
    expect(await findByText('Stop speech')).toBeTruthy();

    fireEvent.press(getByText('Stop speech'));
    expect(Speech.stop).toHaveBeenCalled();
  });
});