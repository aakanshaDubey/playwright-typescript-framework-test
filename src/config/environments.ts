export type Environment = 'dev' | 'staging' | 'prod';

interface EnvConfig {
  baseUrl: string;
  apiUrl: string;
  name: string;
}

const configs: Record<Environment, EnvConfig> = {
  dev: {
    name: 'Development',
    baseUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:5000',
  },
  staging: {
    name: 'Staging',
    baseUrl: 'https://www.saucedemo.com',
    apiUrl: 'https://reqres.in',
  },
  prod: {
    name: 'Production',
    baseUrl: 'https://www.saucedemo.com',
    apiUrl: 'https://reqres.in',
  },
};

export const getEnvConfig = (): EnvConfig => {
  const env = (process.env.ENV ?? 'staging') as Environment;
  if (!configs[env]) {
    throw new Error(`Unknown environment: "${env}". Valid options: dev | staging | prod`);
  }
  console.log(`Running tests against: ${configs[env].name} (${configs[env].baseUrl})`);
  return configs[env];
};

export const envConfig = getEnvConfig();
