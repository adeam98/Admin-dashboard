const ErrorMessage = ({ message }) => {
  if (!message) return null;

  return (
    <div style={{
      backgroundColor: '#ffebee',
      color: '#c62828',
      padding: '10px 15px',
      borderRadius: '4px',
      borderLeft: '5px solid #c62828',
      margin: '10px 0'
    }}>
      <strong>Error: </strong> {message}
    </div>
  );
};

export default ErrorMessage;