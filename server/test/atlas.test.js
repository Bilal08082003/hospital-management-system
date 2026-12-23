import 'dotenv/config';
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {Department,User,Patient} from '../src/models.js';
test('Atlas stores and removes a scoped synthetic workflow record',{skip:!process.env.MONGODB_URI},async()=>{await mongoose.connect(process.env.MONGODB_URI);const suffix=Date.now();const dept=await Department.create({name:`Atlas synthetic test ${suffix}`,description:'Automated test only'});const user=await User.create({name:'Synthetic Test Patient',email:`atlas.patient.${suffix}@example.test`,passwordHash:'test-only-hash',role:'patient'});const patient=await Patient.create({user:user._id,patientCode:`ATLAS-TEST-${suffix}`});assert.equal((await Patient.findById(patient._id)).patientCode,patient.patientCode);await Patient.deleteOne({_id:patient._id});await User.deleteOne({_id:user._id});await Department.deleteOne({_id:dept._id});await mongoose.disconnect()});
