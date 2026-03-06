const Loader = ({ text = "Loading data from Gateway..." }) => {
  return (
    <div style={{ padding: '20px', color: '#555', fontStyle: 'italic' }}>
      ⏳ {text}
    </div>
  );
};

export default Loader;