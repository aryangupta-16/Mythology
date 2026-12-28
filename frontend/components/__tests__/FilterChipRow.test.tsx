import { fireEvent, render } from '@testing-library/react-native';
import FilterChipRow from '@/components/FilterChipRow';

const options = [
  { slug: 'ramayana', title: 'Ramayana', count: 4 },
  { slug: 'mahabharata', title: 'Mahabharata', count: 2 },
];

it('renders All plus one chip per option with its count badge', async () => {
  const { getByText } = await render(<FilterChipRow options={options} selected={null} onSelect={() => {}} />);
  expect(getByText('All')).toBeTruthy();
  expect(getByText('Ramayana')).toBeTruthy();
  expect(getByText('4')).toBeTruthy();
  expect(getByText('Mahabharata')).toBeTruthy();
  expect(getByText('2')).toBeTruthy();
});

it('marks the selected chip and reports selections', async () => {
  const onSelect = jest.fn();
  const { getByText } = await render(<FilterChipRow options={options} selected="ramayana" onSelect={onSelect} />);

  const active = getByText('Ramayana').parent!;
  const inactive = getByText('Mahabharata').parent!;
  expect(active.props.accessibilityState.selected).toBe(true);
  expect(inactive.props.accessibilityState.selected).toBe(false);

  fireEvent.press(getByText('Ramayana'));
  expect(onSelect).toHaveBeenLastCalledWith('ramayana');

  fireEvent.press(getByText('All'));
  expect(onSelect).toHaveBeenLastCalledWith(null);
});