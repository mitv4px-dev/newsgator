'use client';

import { useState, useEffect } from 'react';

export default function DebugPage() {
  const [status, setStatus] = useState('Starting...');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const testAPI = async () => {
      try {
        setStatus('Fetching from /api/articles...');
        console.log('Starting API test...');
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch('/api/articles?limit=2', {
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        setStatus(`Response received: ${response.status}`);
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        setStatus('Success!');
        setData(result);
        console.log('API Response:', result);
      } catch (err) {
        console.error('API Error:', err);
        if (err instanceof Error) {
          if (err.name === 'AbortError') {
            setError('Request timed out after 10 seconds');
          } else {
            setError(err.message);
          }
        } else {
          setError('Unknown error occurred');
        }
        setStatus('Error occurred');
      }
    };

    testAPI();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>API Debug Page</h1>
      <div style={{ marginBottom: '20px' }}>
        <strong>Status:</strong> {status}
      </div>
      
      {error && (
        <div style={{ color: 'red', marginBottom: '20px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {data && (
        <div>
          <h2>API Response:</h2>
          <div style={{ background: '#f5f5f5', padding: '10px', overflow: 'auto', maxHeight: '400px' }}>
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}