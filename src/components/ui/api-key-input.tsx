import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AIMLService } from '@/lib/aiml-service';
import { Key, Check, X } from 'lucide-react';

interface ApiKeyInputProps {
  onApiKeySet: () => void;
}

export function ApiKeyInput({ onApiKeySet }: ApiKeyInputProps) {
  const [apiKey, setApiKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "Please enter your AIML API key",
        variant: "destructive",
      });
      return;
    }

    setIsValidating(true);
    
    try {
      const isValid = await AIMLService.testApiKey(apiKey.trim());
      
      if (isValid) {
        AIMLService.saveApiKey(apiKey.trim());
        toast({
          title: "Success",
          description: "AIML API key saved successfully",
        });
        onApiKeySet();
      } else {
        toast({
          title: "Invalid API Key",
          description: "Please check your AIML API key and try again",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to validate API key. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          <CardTitle>AIML API Key Required</CardTitle>
        </div>
        <CardDescription>
          Enter your AIML API key to generate smart contracts with AI assistance
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="api-key">API Key</Label>
          <Input
            id="api-key"
            type="password"
            placeholder="Enter your AIML API key..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSaveApiKey()}
          />
        </div>
        
        <Button
          onClick={handleSaveApiKey}
          disabled={isValidating || !apiKey.trim()}
          className="w-full"
        >
          {isValidating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Validating...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-2" />
              Save API Key
            </>
          )}
        </Button>
        
        <div className="text-xs text-muted-foreground">
          <p>Don't have an AIML API key?</p>
          <a 
            href="https://aimlapi.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Get one from AIMLAPI.com
          </a>
        </div>
      </CardContent>
    </Card>
  );
}