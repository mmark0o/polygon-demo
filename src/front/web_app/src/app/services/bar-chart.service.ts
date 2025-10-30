import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/evnironment';

@Injectable({
  providedIn: 'root'
})
export class BarChartService {
  baseUrl = `${environment.apiUrl}/Projekat`;
  constructor(private http: HttpClient) { }

  getHistogram(projekatId:number){
    return this.http.put<any[]>(this.baseUrl+'/GetHistogramTasksByProject', null, { //debug
      params: { projekatId: projekatId.toString() }
    });
  }
}
