import { registerAs } from '@nestjs/config';

export default registerAs('security', () => ({
  ipWhitelist: process.env.IP_WHITELIST?.split(',').map((ip) => ip.trim()) || [],
  allowedUserAgents:
    process.env.ALLOWED_USER_AGENTS?.split(',').map((ua) => ua.trim()) || [],
  enableIpCheck: process.env.ENABLE_IP_CHECK === 'true',
  enableUserAgentCheck: process.env.ENABLE_USER_AGENT_CHECK === 'true',
}));
