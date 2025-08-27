
import { HttpClient } from '@angular/common/http';

import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({

  providedIn: 'root'

})

export class OtpService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  sendOtp(email: string) {

    return this.http.post(`${this.apiUrl}/api/send-otp`, { email });

  }

  verifyOtp(email: string, otp: string) {

    return this.http.post(`${this.apiUrl}/api/verify-otp`, { email, otp });

  }

}