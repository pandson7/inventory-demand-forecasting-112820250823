#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { InventoryForecastingStack112820250823 } from '../lib/cdk-stack';

const app = new cdk.App();
new InventoryForecastingStack112820250823(app, 'InventoryForecastingStack112820250823', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
