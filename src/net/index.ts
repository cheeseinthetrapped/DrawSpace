import {NetService} from '../model';import {LocalNet} from './local';import {SupabaseNet,url,key} from './supabase'
export const net:NetService=url&&key?new SupabaseNet(url,key):new LocalNet()
