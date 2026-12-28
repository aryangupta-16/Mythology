/**
 * TempleGallery (Phase 4) renders the "Sacred sites" rich cards on every
 * deity profile: one serif-named card per parsed temple, each with its
 * (location or significance) detail line, and a count pillar. Editorial
 * narrative filler from the free-text source is dropped. Rendering one state
 * per test keeps the async act() scopes clean.
 */
import { render, fireEvent } from '@testing-library/react-native';
import TempleGallery from '@/components/detail-blocks/TempleGallery';

const SAMPLE = [
  'Among the most celebrated: Vaishno Devi (Katra, Jammu),',
  'Ambaji (Gujarat), and Mumba Devi (Mumbai).',
].join(' ');

describe('TempleGallery', () => {
  it('renders a count pillar and a named card per temple with its detail', async () => {
    const screen = await render(<TempleGallery temples={SAMPLE} />);

    expect(screen.getByText('3 sites')).toBeTruthy();
    expect(screen.getByText('Sacred sites')).toBeTruthy();
    expect(screen.getByText('Vaishno Devi')).toBeTruthy();
    expect(screen.getByText('Katra, Jammu')).toBeTruthy();
    expect(screen.getByText('Ambaji')).toBeTruthy();
    expect(screen.getByText('Gujarat')).toBeTruthy();
    expect(screen.getByText('Mumba Devi')).toBeTruthy();
    expect(screen.getByText('Mumbai')).toBeTruthy();
  });

  it('drops blanket narrative clauses ("worship in nearly every temple")', async () => {
    const screen = await render(
      <TempleGallery
        temples="Kashi Vishwanath (Varanasi), but Lakshmi worship in nearly every Vishnu temple as his consort."
      />,
    );

    expect(screen.getByText('Kashi Vishwanath')).toBeTruthy();
    expect(screen.getByText('Varanasi')).toBeTruthy();
    expect(screen.queryByText(/Lakshmi worship/)).toBeNull();
    expect(screen.queryByText(/consort/)).toBeNull();
  });

  it('matches the singular "site" label for a single entry', async () => {
    const screen = await render(<TempleGallery temples="Temple of Dawn." />);
    expect(screen.getByText('1 site')).toBeTruthy();
    expect(screen.getByText('Temple of Dawn')).toBeTruthy();
  });

  it('renders nothing when there is no temple text', async () => {
    const screen = await render(<TempleGallery temples={null} />);
    expect(screen.queryByText('Sacred sites')).toBeNull();

    const empty = await render(<TempleGallery temples={undefined} />);
    expect(empty.queryByText('Sacred sites')).toBeNull();
  });

  it('tapping a site card name navigates to that temple page', async () => {
    const expoRouter = require('expo-router');
    expoRouter.__router.push.mockClear();

    const screen = await render(<TempleGallery temples={SAMPLE} />);
    fireEvent.press(screen.getByText('Vaishno Devi'));

    expect(expoRouter.__router.push).toHaveBeenCalledWith(
      expect.objectContaining({ pathname: '/node/[slug]', params: { slug: 'vaishno-devi' } }),
    );
  });

  it('an unresolvable site name is not tappable and shows no chevron', async () => {
    const screen = await render(<TempleGallery temples="A temple that has no page yet." />);
    const name = screen.getByText('temple that has no page yet');
    expect(name.props.accessibilityRole).toBeUndefined();
    expect(screen.queryByText('›')).toBeNull();
  });
});