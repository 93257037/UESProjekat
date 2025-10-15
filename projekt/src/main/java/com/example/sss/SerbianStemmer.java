package com.example.sss;


// Implementacija steming algo za srpski jezik(kopija snowball algoritma)
 
public class SerbianStemmer {
    
    private String current;
    private int cursor;
    private int limit;
    private int p1;
    private boolean no_diacritics;
    

    public String stem(String word) {
        if (word == null || word.isEmpty()) {
            return word;
        }
        
   
        current = word;
        cursor = 0;
        limit = word.length();
        p1 = 0;
        no_diacritics = true;
        

        cyr_to_lat();
        prelude();
        mark_regions();
        

        Step_1();
        if (!Step_2()) {
            Step_3();
        }
        
        return current;
    }
    
 
    private void cyr_to_lat() {
        current = current.replace("а", "a")
                        .replace("б", "b")
                        .replace("в", "v")
                        .replace("г", "g")
                        .replace("д", "d")
                        .replace("ђ", "đ")
                        .replace("е", "e")
                        .replace("ж", "ž")
                        .replace("з", "z")
                        .replace("и", "i")
                        .replace("ј", "j")
                        .replace("к", "k")
                        .replace("л", "l")
                        .replace("љ", "lj")
                        .replace("м", "m")
                        .replace("н", "n")
                        .replace("њ", "nj")
                        .replace("о", "o")
                        .replace("п", "p")
                        .replace("р", "r")
                        .replace("с", "s")
                        .replace("т", "t")
                        .replace("ћ", "ć")
                        .replace("у", "u")
                        .replace("ф", "f")
                        .replace("х", "h")
                        .replace("ц", "c")
                        .replace("ч", "č")
                        .replace("џ", "dž")
                        .replace("ш", "š");
    }
    

    private void prelude() {
        current = current.replaceAll("([bcdfghjklmnpqrstvwxyz])(ije)([bcdfghjklmnpqrstvwxyz])", "$1e$3");
        current = current.replaceAll("([bcdfghjklmnpqrstvwxyz])(je)([bcdfghjklmnpqrstvwxyz])", "$1e$2");
        current = current.replace("dj", "đ");
    }
    

    private void mark_regions() {
        for (int i = 0; i < current.length(); i++) {
            if (isVowel(current.charAt(i))) {
                p1 = i + 1;
                break;
            }
        }
        
        for (int i = p1; i < current.length(); i++) {
            if (isVowel(current.charAt(i))) {
                p1 = i + 1;
                break;
            }
        }
        
        for (int i = 0; i < current.length(); i++) {
            if (current.charAt(i) == 'r') {
                if (i >= 2) {
                    p1 = Math.max(p1, i + 1);
                }
                break;
            }
        }
    }
    

    private boolean isVowel(char c) {
        return "aeiou".indexOf(Character.toLowerCase(c)) != -1;
    }
    

    private boolean inR1() {
        return p1 <= cursor;
    }
    
 
    private void Step_1() {
        if (current.endsWith("ima") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        } else if (current.endsWith("ova") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        } else if (current.endsWith("eva") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        } else if (current.endsWith("ama") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        }
        
        if (current.endsWith("ati") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        } else if (current.endsWith("iti") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        } else if (current.endsWith("eti") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        } else if (current.endsWith("uti") && current.length() > 4) {
            current = current.substring(0, current.length() - 3);
        }
    }
    

    private boolean Step_2() {
        if (inR1()) {
            if (current.endsWith("ski") && current.length() > 4) {
                current = current.substring(0, current.length() - 3);
                return true;
            } else if (current.endsWith("ska") && current.length() > 4) {
                current = current.substring(0, current.length() - 3);
                return true;
            } else if (current.endsWith("sko") && current.length() > 4) {
                current = current.substring(0, current.length() - 3);
                return true;
            }
        }
        return false;
    }
    

    private void Step_3() {
        if (inR1()) { 
            if (current.endsWith("en") && current.length() > 3) {
                current = current.substring(0, current.length() - 2);
            } else if (current.endsWith("an") && current.length() > 3) {
                current = current.substring(0, current.length() - 2);
            } else if (current.endsWith("ost") && current.length() > 4) {
                current = current.substring(0, current.length() - 3);
            } else if (current.endsWith("a") && current.length() > 2) {
                current = current.substring(0, current.length() - 1);
            } else if (current.endsWith("e") && current.length() > 2) {
                current = current.substring(0, current.length() - 1);
            } else if (current.endsWith("i") && current.length() > 2) {
                current = current.substring(0, current.length() - 1);
            } else if (current.endsWith("o") && current.length() > 2) {
                current = current.substring(0, current.length() - 1);
            } else if (current.endsWith("u") && current.length() > 2) {
                current = current.substring(0, current.length() - 1);
            }
        }
    }
}