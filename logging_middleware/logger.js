
async function Log(stack, level, packageName, message) {

    try {
        const payload = {
            stack: stack,
            level: level,
            package: packageName,
            message: message
        };

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJ1cGF0bmFtQGdpdGFtLmluIiwiZXhwIjoxNzgwODE0MjU2LCJpYXQiOjE3ODA4MTMzNTYsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiI1Y2U4ZTc0NS01NmEwLTQ2YzEtYjY2YS02MGQ5OTlkOGM3NjEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJwYXRuYW0gdXNtYW4iLCJzdWIiOiI4NDRlZDcyMy1iM2MwLTRiOWYtYmYzMS1hNDVlMGUzZDdmYTAifSwiZW1haWwiOiJ1cGF0bmFtQGdpdGFtLmluIiwibmFtZSI6InBhdG5hbSB1c21hbiIsInJvbGxObyI6IjIwMjMwMDQ5NTgiLCJhY2Nlc3NDb2RlIjoid2dLdGdaIiwiY2xpZW50SUQiOiI4NDRlZDcyMy1iM2MwLTRiOWYtYmYzMS1hNDVlMGUzZDdmYTAiLCJjbGllbnRTZWNyZXQiOiJGcUpXVE1LbU5rQ3lqSGJ3In0.cQvxzHKQtqbIrbTa9Q13NmaELvw5jb7i-gVNK5k8vuE'
        };

        const endpointUrl = process.env.LOG_ENDPOINT_URL || 'http://4.224.186.213/evaluation-service/logs'; 
        

        console.log('\n[DEBUG] Sending Payload:', JSON.stringify(payload, null, 2));

        const response = await fetch(endpointUrl, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const responseData = await response.json();
        console.log(`=== Log Sent Successfully (${level}) ===`);
        return responseData;

    } catch (error) {
        console.error('Failed to send log:', error.message);
        return null;
    }
}

module.exports = { Log };

if (require.main === module) {
    (async () => {
        console.log("Initializing strict assessment test sequence...");
        
 
        await Log(
            "backend",                           
            "info",                             
            "service",                         
            "Application started successfully." 
        );

        await Log(
            "backend",                          
            "error",                             
            "db",                                
            "Database connection timeout."      
        );
    })();
}