import { Router } from 'express';
import { spawn } from 'child_process';
import path from 'path';

const router = Router();

// Helper function to execute Python scripts
const executePythonScript = (action: string, inputData: any): Promise<any> => {
  return new Promise((resolve, reject) => {
    const pythonScriptPath = path.join(process.cwd(), 'python_bridge.py');
    const pythonProcess = spawn('python3', [pythonScriptPath, action]);
    
    let stdout = '';
    let stderr = '';
    
    pythonProcess.stdout.on('data', (data: any) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data: any) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code: any) => {
      if (code === 0) {
        try {
          // Filter out non-JSON lines (like the Gemini API success message)
          const lines = stdout.trim().split('\n');
          let jsonLine = '';
          
          // Find the line that starts with { (JSON)
          for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith('{') || trimmedLine.startsWith('[')) {
              jsonLine = trimmedLine;
              break;
            }
          }
          
          if (!jsonLine) {
            // If no JSON found, try the last non-empty line
            for (let i = lines.length - 1; i >= 0; i--) {
              const trimmedLine = lines[i].trim();
              if (trimmedLine && (trimmedLine.startsWith('{') || trimmedLine.startsWith('['))) {
                jsonLine = trimmedLine;
                break;
              }
            }
          }
          
          if (jsonLine) {
            const result = JSON.parse(jsonLine);
            resolve(result);
          } else {
            reject(new Error(`No valid JSON found in Python output: ${stdout}`));
          }
        } catch (error) {
          reject(new Error(`Failed to parse Python output: ${stdout}`));
        }
      } else {
        reject(new Error(`Python script failed with code ${code}: ${stderr}`));
      }
    });
    
    // Send input data to Python script
    pythonProcess.stdin.write(JSON.stringify(inputData));
    pythonProcess.stdin.end();
  });
};

// Generate Advertisement
router.post('/generate-ad', async (req, res) => {
  try {
    const { policies_data, dashboard_data, leads_and_news, ad_length, platform } = req.body;
    
    const inputData = {
      policies_data: policies_data || {},
      dashboard_data: dashboard_data || {},
      leads_and_news: leads_and_news || {},
      ad_length: ad_length || 'medium',
      platform: platform || 'Facebook'
    };
    
    const result = await executePythonScript('generate_ad', inputData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          image_prompt: result.image_prompt,
          ad_caption: result.ad_caption
        }
      });
    } else {
      throw new Error(result.error || 'Python script failed');
    }
  } catch (error) {
    console.error('Error generating ad:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate advertisement: ' + (error instanceof Error ? error.message : String(error))
    });
  }
});

// Generate Image
router.post('/generate-image', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Image prompt is required'
      });
    }
    
    const inputData = { prompt };
    const result = await executePythonScript('generate_image', inputData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          image_data: result.image_data || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzMzNzNkYyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFJIEdlbmVyYXRlZCBJbWFnZTwvdGV4dD48L3N2Zz4=",
          status: result.status || "completed"
        }
      });
    } else {
      throw new Error(result.error || 'Python script failed');
    }
  } catch (error) {
    console.error('Error generating image:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate image: ' + (error instanceof Error ? error.message : String(error))
    });
  }
});

// Analyze Customer Note
router.post('/analyze-note', async (req, res) => {
  try {
    const { customer_details, convo_history, new_note } = req.body;
    
    if (!customer_details || !new_note) {
      return res.status(400).json({
        success: false,
        error: 'Customer details and new note are required'
      });
    }
    
    const inputData = {
      customer_details,
      convo_history: convo_history || [],
      new_note
    };
    
    const result = await executePythonScript('update_note', inputData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          customer_status: result.customer_status,
          next_followup_date: result.next_followup_date,
          followup_focus: result.followup_focus
        }
      });
    } else {
      throw new Error(result.error || 'Python script failed');
    }
  } catch (error) {
    console.error('Error analyzing note:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze customer note: ' + (error instanceof Error ? error.message : String(error))
    });
  }
});

// Generate Follow-up Message
router.post('/generate-followup', async (req, res) => {
  try {
    const { 
      customer_details, 
      convo_history, 
      followup_focus, 
      contact_platform, 
      additional_content 
    } = req.body;
    
    if (!customer_details || !followup_focus) {
      return res.status(400).json({
        success: false,
        error: 'Customer details and followup focus are required'
      });
    }
    
    const inputData = {
      customer_details,
      convo_history: convo_history || [],
      followup_focus,
      contact_platform: contact_platform || "General",
      additional_content: additional_content || ""
    };
    
    const result = await executePythonScript('generate_followup', inputData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          message: result.message
        }
      });
    } else {
      throw new Error(result.error || 'Python script failed');
    }
  } catch (error) {
    console.error('Error generating followup:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate follow-up message: ' + (error instanceof Error ? error.message : String(error))
    });
  }
});

export default router;
