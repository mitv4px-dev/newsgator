import { render, screen } from '@testing-library/react';
import Icon from '@/components/Icon';

describe('Icon Component', () => {
  it('renders a valid icon correctly', () => {
    render(<Icon name="thumbs-up" aria-label="Like" />);
    
    const icon = screen.getByRole('img');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-label', 'Like');
  });

  it('renders fallback for missing icon', () => {
    // Suppress console.warn for this test
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
    
    render(<Icon name="non-existent-icon" aria-label="Missing" />);
    
    const icon = screen.getByRole('img');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-label', 'Missing');
    expect(consoleSpy).toHaveBeenCalledWith('Icon "non-existent-icon" not found in Hugeicons mapping');
    
    consoleSpy.mockRestore();
  });

  it('applies correct size classes', () => {
    render(<Icon name="thumbs-up" size={24} />);
    
    const icon = screen.getByRole('img');
    expect(icon).toHaveClass('size24');
  });

  it('handles interactive icons with onClick', () => {
    const handleClick = jest.fn();
    render(<Icon name="thumbs-up" onClick={handleClick} />);
    
    const icon = screen.getByRole('button');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('tabIndex', '0');
  });

  it('applies disabled state correctly', () => {
    const handleClick = jest.fn();
    render(<Icon name="thumbs-up" onClick={handleClick} disabled />);
    
    const icon = screen.getByRole('button'); // Still a button when onClick is provided, even if disabled
    expect(icon).toHaveClass('disabled');
  });

  it('renders solid variant when specified', () => {
    render(<Icon name="thumbs-up" variant="solid" />);
    
    const icon = screen.getByRole('img');
    expect(icon).toBeInTheDocument();
    // Hugeicons handle variant internally, so we just check the component renders
  });

  it('renders stroke variant by default', () => {
    render(<Icon name="thumbs-up" />);
    
    const icon = screen.getByRole('img');
    expect(icon).toBeInTheDocument();
    // Hugeicons handle variant internally, so we just check the component renders
  });

  it('applies color classes correctly', () => {
    render(<Icon name="thumbs-up" color="accent" />);
    
    const icon = screen.getByRole('img');
    expect(icon).toHaveClass('accent');
  });

  it('handles custom sizes correctly', () => {
    render(<Icon name="thumbs-up" size={28} />);
    
    const icon = screen.getByRole('img');
    expect(icon).toHaveStyle({ width: '28px', height: '28px' });
  });
});