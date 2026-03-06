const Button = ({ 
  children, 
  onClick, 
  type = "button", 
  variant = "primary", 
  disabled = false 
}) => {
  
  // A quick way to change colors based on the "variant" we pass in
  const getBackgroundColor = () => {
    if (disabled) return '#cccccc';
    if (variant === 'danger') return '#dc3545'; // Red for delete
    if (variant === 'success') return '#28a745'; // Green for save
    return '#007bff'; // Blue for primary/default
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        backgroundColor: getBackgroundColor(),
        color: 'white',
        padding: '10px 15px',
        border: 'none',
        borderRadius: '4px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontWeight: 'bold',
        fontSize: '14px',
        transition: 'opacity 0.2s'
      }}
      // Simple hover effect trick using inline events
      onMouseEnter={(e) => { if (!disabled) e.target.style.opacity = 0.8; }}
      onMouseLeave={(e) => { if (!disabled) e.target.style.opacity = 1; }}
    >
      {children}
    </button>
  );
};

export default Button;