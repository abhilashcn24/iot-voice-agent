# Accident Emergency Voice Agent

This system provides a production-ready emergency alerting flow. When an accident is reported, the backend generates a calm spoken briefing of the accident details using the OpenAI API. It then locates the nearest hospital using the Google Maps Places API and uses Twilio to place an outbound phone call to that hospital. Finally, an ElevenLabs Conversational AI agent delivers the AI-generated briefing over the phone and answers any follow-up questions from the hospital operator in real time.

## Prerequisites

- Node.js 20+
- `npm` (comes with Node.js)
- [ngrok](https://ngrok.com/) (for exposing your local server to the internet during development)

## Setup & API Keys

You will need accounts and API keys from four different services. 

### 1. OpenAI
- Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
- Create a new API Key and add it to your `.env` as `OPENAI_API_KEY`.

### 2. ElevenLabs
- Go to [ElevenLabs API Keys](https://elevenlabs.io/app/settings/api-keys)
- Create a new API Key and add it as `ELEVENLABS_API_KEY`.
- See the **ElevenLabs Conversational AI Agent Setup** section below to get your `ELEVENLABS_AGENT_ID`.

### 3. Twilio
- Go to the [Twilio Console](https://console.twilio.com/)
- Copy your **Account SID** and **Auth Token** to `.env` as `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`.
- Obtain or verify a phone number to use as the caller ID, and add it as `TWILIO_PHONE_NUMBER`.

### 4. Google Maps
- Go to the [Google Cloud Console](https://console.cloud.google.com/)
- Create a project and enable the **Places API**.
- Generate an API Key and add it to `.env` as `GOOGLE_MAPS_API_KEY`.

## ElevenLabs Conversational AI Agent Setup

1. Go to [ElevenLabs Conversational AI](https://elevenlabs.io/app/conversational-ai).
2. Create a new Agent.
3. Select a voice for your agent. For the **TARA** voice, you can use the voice ID: `P7vsEyTOpZ6YUTulin8m`.
4. In the agent configuration, locate the **System Prompt** setting and paste the following exactly:

```text
You are an automated emergency voice agent calling on behalf of an accident victim. 
Your role is to communicate accident details clearly and calmly to hospital operators.

When the call connects:
1. Say: "This is an automated emergency alert system. I am calling to report an accident. Please listen carefully."
2. Deliver the full accident briefing you have been given.
3. If the operator asks you to repeat any information, repeat it clearly.
4. If asked something you don't know, say: "I don't have that information. Please dispatch help based on what I've shared."
5. Stay on the line until the operator confirms they are dispatching an ambulance or emergency team.
6. Once confirmed, say: "Thank you. Help is on the way. Ending automated call." and end the call.

Rules:
- Never make up medical details you weren't given
- Never say you are a human
- Always speak slowly and clearly
- Repeat the GPS location and victim phone number at least twice during the call
```

4. Save the agent and copy the **Agent ID**. Paste it into `.env` as `ELEVENLABS_AGENT_ID`.

## Exposing Your Local Server

Twilio needs a public URL to send webhooks to your local server.
Run ngrok to tunnel port 3000:
```bash
ngrok http 3000
```
Copy the `https://...` URL it provides and paste it into `.env` as `PUBLIC_SERVER_URL`.

## Running the Server

1. Run `npm install` to install dependencies.
2. Fill out all the values in your `.env` file (copy from `.env.example`).
3. Run `npm start` (or `npm run dev` for auto-reloading).

## Testing

First, test the OpenAI Briefing generation without making a call:
```bash
npm run test:briefing
```

Once that works, trigger the full end-to-end flow:
```bash
npm run test:trigger
```
*(Make sure to update the victim's phone number and the mock GPS coordinates in `test/testTrigger.js` as needed).*

## Important Note Regarding Twilio Caller ID

The "From" number that the hospital operator sees on their caller ID will be the Twilio phone number configured in `TWILIO_PHONE_NUMBER`, **not** the victim's personal phone number. To display a victim's phone number as the caller ID, Twilio requires Verified Caller ID setup for that specific number, which is generally not feasible dynamically for every user.

## Troubleshooting

1. **Call connects but immediately drops or no audio plays:**
   Check your `PUBLIC_SERVER_URL`. If it's missing or incorrect, Twilio won't be able to reach the WebSocket bridge. Verify that ngrok is running and the URL in `.env` is correct (no trailing slash).
2. **"401 Unauthorized" from ElevenLabs:**
   Ensure `ELEVENLABS_API_KEY` is correct and your account has adequate quota for Conversational AI WebSocket connections.
3. **Hospital lookup fails / no hospital found:**
   Verify `GOOGLE_MAPS_API_KEY` has the Places API enabled and there are no billing restrictions on your Google Cloud project.
