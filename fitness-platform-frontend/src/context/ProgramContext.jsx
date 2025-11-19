import { createContext, useContext, useState } from 'react';

const ProgramContext = createContext(null);

export const ProgramProvider = ({ children }) => {
  const [currentProgram, setCurrentProgram] = useState(null);
  const [programs, setPrograms] = useState([]);

  const saveGeneratedProgram = (program) => {
    setCurrentProgram(program);
    setPrograms(prev => [program, ...prev]);
  };

  const clearCurrentProgram = () => {
    setCurrentProgram(null);
  };

  const value = {
    currentProgram,
    programs,
    saveGeneratedProgram,
    clearCurrentProgram,
    setPrograms
  };

  return (
    <ProgramContext.Provider value={value}>
      {children}
    </ProgramContext.Provider>
  );
};

export const useProgram = () => {
  const context = useContext(ProgramContext);
  if (!context) {
    throw new Error('useProgram must be used within ProgramProvider');
  }
  return context;
};

export default ProgramContext;
