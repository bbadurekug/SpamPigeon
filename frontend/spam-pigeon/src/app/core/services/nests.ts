import { Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';


export interface Nest {
  Id: number;
  Name: string;
  ImageData: string;
  OwnerId: number;
  Members: number[];
}


@Injectable({
  providedIn: 'root'
})

export class Nests {

  private apiUrl = enviroment.apiUrl;

  private userNestSubject = new BehaviorSubject<Nest[]>([]);
  public userNests$ = this.userNestSubject.asObservable();

  constructor(private http: HttpClient) {}

  getUserNests(id: number | null): Observable<Nest[]> {
    return this.http.get<Nest[]>(`${this.apiUrl}/users/${id}/nests`)
      .pipe(
        tap(Nests => this.userNestSubject.next(Nests))
    );
  }

  addNest(id: number | null, nestName: string, nestImageData: string | null): Observable<Nest> {
    return this.http.post<Nest>(`${this.apiUrl}/users/${id}/nests`, { nestName, nestImageData }).pipe(
      tap(() => {
        this.getUserNests(id).subscribe();
      })
    );
  }

}
